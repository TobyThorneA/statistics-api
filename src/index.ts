import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import connectDB from "./config/db";
// import leadsRoutes from "./routes/leads";
// import financeRoutes from "./routes/finance";
// import usersRoutes from "./routes/users";
import allDataRoutes from "./routes/allDataRoutes";
import cors from "cors";


dotenv.config(); // dotenv подключаем первым, чтобы process.env был доступен

// Подключаем MongoDB
connectDB()
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1); // если не подключились, выходим
  });

const app = express();

app.use(cors({
  origin: "http://localhost:5173", // адрес фронтенда
  credentials: true, // если будут куки/авторизация
}));

// Middleware
app.use(express.json()); // для JSON
app.use(express.urlencoded({ extended: true })); // для form-data
app.use(morgan("dev")); // логирование запросов в консоль

// Роуты
// app.use("/api/leads", leadsRoutes);
// app.use("/api/finance", financeRoutes);
// app.use("/api/users", usersRoutes);
app.use("/api/allData", allDataRoutes);

// Обработка 404 — если маршрут не найден
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

// Глобальный обработчик ошибок
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Server error:", err.stack);
  res.status(500).json({ message: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


