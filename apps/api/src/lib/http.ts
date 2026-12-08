export function createJsonGetHandler<T>(read: () => Promise<T> | T) {
  return async function handle(request: Request): Promise<Response> {
    if (request.method !== "GET") {
      return new Response(null, { status: 405, headers: { Allow: "GET" } });
    }
    return Response.json(await read());
  };
}
