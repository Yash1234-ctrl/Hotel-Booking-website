import app from "./app.js";

const PORT = process.env.PORT || 4000;

// Print helpful startup info for debugging connection issues
console.log(`Starting server from cwd=${process.cwd()}`);
console.log(`Configured FRONTEND_URL=${process.env.FRONTEND_URL}`);

app.listen(PORT, () => {
    console.log(`SERVER HAS STARTED AT PORT ${PORT}`);
});
