import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useNavigate } from "react-router-dom";
// import zus from "./utils/zustand";
import { loginUser } from "../firebase.auth";
import { getDocument } from "../firestore";
import zustand from "./utils/zustand";
// import zustand from "./utils/zustand";

const schema = yup
  .object({
    username: yup.string().required(),
    email: yup.string().email().required(),
    password: yup.string().required(),
  })
  .required();
type FormData = yup.InferType<typeof schema>;

export default function App() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });
  const nav = useNavigate();
  // const email = zustand.users;

const onSubmit = async (data: FormData) => {
  try {
    // Clear any existing user info
    // zustand.getState().clearusers();

    const userinfo = await loginUser(data.email, data.password);
    console.log("pp", userinfo);

    if (userinfo) {
      const userDoc = await getDocument("users", data.email);
      console.log("ner", userDoc);

      zustand.getState().addtousers({
        username: userDoc?.username,
        email: userDoc?.email,
        location: userDoc?.location,
        phone: userDoc?.phone,
        Dob: userDoc?.Dob,
      });

      nav("/App");
    } else {
      alert("Authentication failed.");
    }
  } catch (error) {
    console.error("Login error:", error);
    alert("Something went wrong.");
  }
};



  

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-700 mb-6">
          Login
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col">
            <label htmlFor="username" className="text-gray-600 mb-2">
              Username
            </label>
            <input
              id="username"
              {...register("username")}
              className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your username"
            />
            {errors.username && (
              <p className="text-red-500 text-sm">{errors.username.message}</p>
            )}
          </div>

          <div className="flex flex-col">
            <label htmlFor="email" className="text-gray-600 mb-2">
              Email
            </label>
            <input
              id="email"
              {...register("email")}
              type="email"
              className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          <div className="flex flex-col">
            <label htmlFor="password" className="text-gray-600 mb-2">
              Password
            </label>
            <input
              id="password"
              {...register("password")}
              type="password"
              className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your password"
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Submit
          </button>
        </form>

        <button
          onClick={() => nav("/Signin")}
          className="w-full mt-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Sign In
        </button>
      </div>
    </div>
  );
}
