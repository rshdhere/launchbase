# Clear, compact code

Write a few straightforward lines when they solve the problem. Prefer descriptive names and focused functions. Keep validation, error handling and edge cases intact. Add a short comment when a decision, constraint or side effect needs explanation.

For HTTP endpoints, follow the existing contract. Typical responses include 200 for success, 201 for creation, 204 for success without a body, 400 for invalid input, 401 for missing or invalid authentication, 403 for insufficient permission, 404 for missing resources, and 409 for conflicts. Use 500 for unexpected server failures. Give clients actionable, safe errors and preserve framework-managed auth responses and cookies.
