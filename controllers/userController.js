import AppError from "../utils/appError.js";
import { User } from "../models/userModel.js";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";


export const createUser = async (req, res, next) => {
  try {
    const { email, password, ...rest } = req.body;

    
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return next(new AppError("Email already in use", 400));
    }

    
    const hashedPassword = await bcrypt.hash(password, 10);

    
    const resumeValue = rest.resume || `${uuidv4()}.pdf`;

    const user = await User.create({
      email,
      password: hashedPassword,
      resume: resumeValue,
      ...rest,
    });

    const { password: _, ...safeUser } = user.toJSON();
    res.status(201).json(safeUser);
  } catch (error) {
    console.error("Create user error:", error);
    next(error);
  }
};


export const userLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return next(new AppError("Invalid email or password", 400));
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return next(new AppError("Invalid email or password", 400));
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    const { password: _, ...safeUser } = user.toJSON();
    res.status(200).json({
      message: "Login successful",
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error("User login error:", error);
    next(error);
  }
};


export const getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
    });
    res.status(200).json(users);
  } catch (error) {
    console.error("Get all users error:", error);
    next(error);
  }
};


export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Get user by ID error:", error);
    next(error);
  }
};


export const updateUser = async (req, res, next) => {
  try {
    const { password, ...rest } = req.body;
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    
    if (password) {
      rest.password = await bcrypt.hash(password, 10);
    }

    
    if (!rest.resume) {
      rest.resume = user.resume;
    }

    await user.update(rest);

    const { password: _, ...safeUser } = user.toJSON();
    res.status(200).json(safeUser);
  } catch (error) {
    console.error("Update user error:", error);
    next(error);
  }
};


export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError("User not found", 404));
    }

    await user.destroy();
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    next(error);
  }
};
