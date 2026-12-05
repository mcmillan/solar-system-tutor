/** Response body of `GET /api/health`. */
export type HealthResponse = {
	ok: true;
	/** Whether the server has an Anthropic API key, i.e. whether the tutor can answer. */
	tutorAvailable: boolean;
};
