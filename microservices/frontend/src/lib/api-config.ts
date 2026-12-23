export function getApiGatewayUrl(): string {
  return process.env.INTERNAL_API_GATEWAY_URL ?? 'http://kong-api-gateway:8000';
}
