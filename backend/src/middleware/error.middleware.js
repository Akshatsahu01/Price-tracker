export const notFoundHandler = (req, res) => {
	return res.status(404).json({
		success: false,
		message: `Route not found: ${req.method} ${req.originalUrl}`,
	});
};

export const errorHandler = (error, req, res, next) => {
	if (res.headersSent) {
		return next(error);
	}

	const statusCode = error.type === "entity.parse.failed"
		? 400
		: error.statusCode || error.status || 500;

	return res.status(statusCode).json({
		success: false,
		message: error.type === "entity.parse.failed"
			? "Invalid JSON request body"
			: error.message || "Internal server error",
	});
};
