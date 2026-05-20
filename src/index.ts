  // src/index.ts
  import dotenv from "dotenv";
  import express, { Request, Response, NextFunction } from "express";
  import morgan from "morgan";
  import connectDB from "./config/db";
  import allDataRoutes from "./routes/allDataRoutes";
  import avitoRouter from "./routes/avito.router";
  import dailyMetaRoutes from "./routes/dailyMetaRoutes";
  import reportsRoutes from "./routes/reportsRoutes";
  import orderRoutes from "./routes/orderRoutes";
  import userRoutes from "./routes/userRoutes";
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
    origin: (origin, callback) => {
      const whitelist = [
        "http://localhost:5173",
        "http://192.168.1.144:5173",
        "https://statistics.myata-flowers.ru"
      ];
      if (!origin || whitelist.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true
  }));

  // Middleware
  app.use(express.json()); // для JSON
  app.use(express.urlencoded({ extended: true })); // для form-data
  app.use(morgan("dev")); // логирование запросов в консоль

  // Роуты
  app.use("/api/allData", allDataRoutes);
  app.use("/api/dailyMeta", dailyMetaRoutes);
  app.use("/api/reports", reportsRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/users", userRoutes);


  app.use("/api", avitoRouter);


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


