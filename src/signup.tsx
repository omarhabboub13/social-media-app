import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../firebase.auth";
import { createDocument } from "../firestore";
import zustand from "./utils/zustand";
import CloudinaryUpload from "./CloudinaryUpload"; // <-- Cloudinary upload component

const schema = yup
  .object({
    username: yup.string().required("Username is required"),
    email: yup.string().email("Invalid email").required("Email is required"),
    password: yup.string().required("Password is required"),
    Dob: yup.string().required("Date of birth is required"),
    phone: yup.string().required("Phone number is required"),
    location: yup.string().required("Location is required"),
  })
  .required();

interface FormData {
  username: string;
  email: string;
  password: string;
  Dob: string;
  phone: string;
  location: string;
}

export default function Signiup() {
  const [imageUrl, setImageUrl] = useState<string>("");
  const addtoUsers = zustand((state) => state.addtousers);
  const nav = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data.email, data.password);
      const { password, ...rest } = data;

      const userData = {
        ...rest,
        photo: imageUrl || "", // attach uploaded photo
      };

      addtoUsers(userData);
      await createDocument("users", userData, data.email);

      nav("/");
    } catch (err) {
      console.error("Signup failed:", err);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-semibold text-center text-gray-800 mb-6">
          Sign Up
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Username */}
          <div>
            <label htmlFor="username" className="block text-gray-700">
              Name
            </label>
            <input
              type="text"
              id="username"
              {...register("username")}
              className="w-full px-4 py-2 border rounded-lg"
            />
            {errors.username && (
              <p className="text-red-500 text-sm">{errors.username.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-gray-700">
              Email
            </label>
            <input
              type="email"
              id="email"
              {...register("email")}
              className="w-full px-4 py-2 border rounded-lg"
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-gray-700">
              Password
            </label>
            <input
              type="password"
              id="password"
              {...register("password")}
              className="w-full px-4 py-2 border rounded-lg"
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          {/* DOB */}
          <div>
            <label htmlFor="Dob" className="block text-gray-700">
              Date of Birth
            </label>
            <input
              type="date"
              id="Dob"
              {...register("Dob")}
              className="w-full px-4 py-2 border rounded-lg"
            />
            {errors.Dob && (
              <p className="text-red-500 text-sm">{errors.Dob.message}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-gray-700">
              Phone
            </label>
            <input
              type="text"
              id="phone"
              {...register("phone")}
              className="w-full px-4 py-2 border rounded-lg"
            />
            {errors.phone && (
              <p className="text-red-500 text-sm">{errors.phone.message}</p>
            )}
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="block text-gray-700">
              Location
            </label>
            <input
              type="text"
              id="location"
              {...register("location")}
              className="w-full px-4 py-2 border rounded-lg"
            />
            {errors.location && (
              <p className="text-red-500 text-sm">{errors.location.message}</p>
            )}
          </div>

          {/* Profile Photo Upload */}
          <div>
            <label className="block text-gray-700">Profile Photo</label>
            <CloudinaryUpload setImageUrl={setImageUrl} />
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Profile"
                className="mt-2 w-24 h-24 object-cover rounded-full border"
              />
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-200"
          >
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
}
