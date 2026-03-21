import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";

import Cart from "../models/Cart";
import User from "../models/User";
import { handleValidationError } from "../utils/errorHandler";

class UserController {
  syncCart = async (req: Request, res: Response) => {
    try {
      const { items, user } = req.body;
      const userId = user.id;

      if (!userId || !items || !items[0]?.product || !items[0]?.quantity) {
        return res.status(400).json({ message: "Invalid payload" });
      }

      let cart = await Cart.findOne({ user: userId });

      if (cart) {
        const productIndex = cart.items.findIndex(
          (item: any) => item.product.toString() === items[0].product
        );

        if (productIndex > -1) {
          cart.items[productIndex].quantity += items[0].quantity;
        } else {
          cart.items.push({
            product: items[0].product,
            quantity: items[0].quantity,
          });
        }
      } else {
        cart = new Cart({
          user: userId,
          items: [
            {
              product: items[0].product,
              quantity: items[0].quantity,
            },
          ],
        });
      }

      const savedCart = await cart.save();
      await User.findByIdAndUpdate(userId, { cart: savedCart._id });

      res.status(201).json(savedCart);
    } catch (error: any) {
      res.status(500).json({
        message: "Error creating/updating cart",
        error: error.message,
      });
    }
  };

  register = async (req: Request, res: Response) => {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        return res.status(400).json({ error: "All fields are required" });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = new User({ email, name, password: hashedPassword });
      const savedUser = await user.save();
      const jwtSecret = process.env.JWT_SECRET;

      if (!jwtSecret) {
        return res.status(500).json({ error: "Server configuration error" });
      }

      const token = jwt.sign(
        { id: savedUser._id, role: savedUser.role },
        jwtSecret,
        { expiresIn: "7d" }
      );

      res.status(201).json({
        message: "User registered successfully",
        token,
        user: {
          id: savedUser._id,
          name: savedUser.name,
          email: savedUser.email,
          role: savedUser.role,
        },
      });
    } catch (error: any) {
      const validationErrors = handleValidationError(error);
      if (validationErrors) {
        return res.status(400).json({ errors: validationErrors });
      }

      res.status(500).json({ error: "Internal Server Error" });
    }
  };

  login = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res
          .status(400)
          .json({ error: "Email and password are required" });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: "Invalid email or password" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: "Invalid email or password" });
      }

      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        return res.status(500).json({ error: "Server configuration error" });
      }

      const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, {
        expiresIn: "7d",
      });

      res.status(200).json({
        message: "Login successful",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error: any) {
      const validationErrors = handleValidationError(error);
      if (validationErrors) {
        return res.status(400).json({ errors: validationErrors });
      }

      res.status(500).json({ error: "Internal Server Error" });
    }
  };

  getUsers = async (_req: Request, res: Response) => {
    try {
      const users = await User.find();
      res.status(200).json({ users });
    } catch (_error) {
      res.status(500).json({ error: "Server error" });
    }
  };

  getProfile = async (req: Request, res: Response) => {
    try {
      const user = await User.findById(req.user?.id);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.status(200).json(user);
    } catch (_error) {
      res.status(500).json({ error: "Server error" });
    }
  };

  deleteUser = async (req: Request, res: Response) => {
    try {
      const user = await User.findByIdAndDelete(req.user?.id);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.status(200).json({
        message: "User has been deleted successfully",
        data: user,
      });
    } catch (_error) {
      res.status(500).json({ error: "Server error" });
    }
  };

  updateUser = async (req: Request, res: Response) => {
    try {
      const updatedData = req.body;

      if (updatedData.name && updatedData.name.trim() === "") {
        return res.status(400).json({ error: "Name cannot be empty" });
      }

      const user = await User.findByIdAndUpdate(req.user?.id, updatedData, {
        new: true,
        runValidators: true,
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.status(200).json({
        message: "User updated successfully",
        data: user,
      });
    } catch (_error) {
      res.status(500).json({ error: "Server error" });
    }
  };
}

export default new UserController();
