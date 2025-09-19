import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import userRoutes from "./routes/userRoutes.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();


app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173", 
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(morgan("dev"));


app.get("/ping", (req, res) => res.send("Pong"));
app.use("/api/users", userRoutes);


app.use((req, res) => {
  res.status(404).send("OOPS!! 404 Page Not Found");
});


app.use(errorMiddleware);

export default app;
