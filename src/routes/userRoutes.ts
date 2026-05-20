import express from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  searchUsers,
} from "../controllers/userController";

const router = express.Router();

// Поиск по телефону/дате — сначала, чтобы не перекрывало :id
router.get("/search", searchUsers);

// Получить всех пользователей
router.get("/", getAllUsers);

// Получить одного пользователя по ID
router.get("/:id", getUserById);

// Создать, обновить, удалить
router.post("/", createUser);
router.patch("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
