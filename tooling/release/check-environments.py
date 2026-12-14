#!/usr/bin/python3
"""Compare the local release configuration with a platform-gitops checkout."""

import argparse
import json
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]


def directories(root):
    if not root.is_dir():
        raise SystemExit(f"Missing directory {root}")
    names = sorted(entry.name for entry in root.iterdir() if entry.is_dir())
    if not names:
        raise SystemExit(f"No directories under {root}")
    return names


def check(label, actual, expected):
    if actual != expected:
        raise SystemExit(f"Check {label}. Expected {expected}, found {actual}")


def environment_name(directory):
    name = directory.name.partition("-")[2]
    values = list(directory.glob("*/values.yaml"))
    if not name or not values:
        raise SystemExit(f"Expected a numbered environment with Helm values in {directory}")
    for path in values:
        check(path, yaml.safe_load(path.read_text()).get("environment"), name)
    return name


def jobs(workflow):
    path = ROOT / ".github/workflows" / workflow
    return yaml.safe_load(path.read_text())["jobs"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("gitops", type=Path, help="Path to the platform-gitops checkout")
    gitops = parser.parse_args().gitops / "environments"
    folders = directories(gitops)
    names = [environment_name(gitops / folder) for folder in folders]
    projects = ROOT / "infra/projects"
    for project in directories(projects):
        check(project, directories(projects / project / "environments"), folders)

    setup = jobs("setup-environments.yaml")
    check("Setup", setup["setup"]["strategy"]["matrix"]["environment"], names)
    policy = json.loads(setup["protections"]["env"]["POLICY"])
    timers = {"prod": 15, "disaster-recovery": 30}
    protected = {name: timers.get(name, 0) for name in names if name != "dev"}
    check("Protections", policy, protected)
    stages = jobs("promote-release.yaml").values()
    check("Promotion", [stage["with"]["environment"] for stage in stages], names)

    dashboards = ROOT / "observability/dashboards"
    grafana = json.loads((dashboards / "grafana/http.json").read_text())
    new_relic = json.loads((dashboards / "newrelic/http.json").read_text())
    filters = {item["name"]: item for item in grafana["templating"]["list"]}
    variables = {item["name"]: item for item in new_relic["variables"]}
    check("Grafana", filters["environment"]["query"].split(","), names)
    check("New Relic", [item["value"] for item in variables["environment"]["items"]], names)
    print(f"Verified {len(names)} GitOps environments across infrastructure, workflows and dashboards.")


if __name__ == "__main__":
    main()
