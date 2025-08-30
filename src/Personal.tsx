import { useEffect, useState } from "react";
import zustand from "./utils/zustand";
import { useNavigate } from "react-router-dom";
// import { getDownloadURL, ref } from "firebase/storage";
// import { storage } from "./firebase"; // make sure this path is correct
import { getDocument } from "../firestore";

export default function Personal() {
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [photoURL, setPhotoURL] = useState(null);
  const nav = useNavigate();
  
  const user = zustand((state) => state.users);
  const email=user.email;
  const clearUsers = zustand((state) => state.clearusers);

  // 👇 Define getUserPhoto function inside component
  const getUserPhoto = async (email: string) => {
    try {
      const url = await getDocument("users", email);
      return url.photo;
    } catch (error) {
      console.error("Error getting user photo:", error);
      return null;
    }
  };

  useEffect(() => {
    if (user?.email) {
      getUserPhoto(email).then((url) => {
        if (url) setPhotoURL(url);
      });
    }
  }, [user.email]);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 to-indigo-100">
      {/* Navigation */}
      <nav className="w-full h-16 bg-indigo-800 flex items-center justify-between px-6 shadow-md">
        <h1 className="text-white text-lg font-semibold tracking-wide">
          MyApp
        </h1>
        <div className="flex space-x-3">
          <button
            onClick={() => nav("/app")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700 transition duration-200"
          >
            Home
          </button>
          <button className="text-white px-4 py-2 rounded hover:bg-indigo-700 transition duration-200">
            Chats
          </button>
          <button
            onClick={() => nav("/save")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700 transition duration-200"
          >
            Saved
          </button>
          <button
            onClick={() => nav("/Saved")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700 transition duration-200"
          >
            MyPosts
          </button>
          <button
            onClick={() => nav("/personal")}
            className="text-white px-4 py-2 rounded bg-indigo-700 shadow-inner transition"
          >
            Personal
          </button>
        </div>
      </nav>

      {/* Personal Info Card */}
      <div className="flex flex-1 items-center justify-center py-16 px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md text-center">
          {photoURL && (
            <img
              src={photoURL}
              alt="Profile"
              className="w-32 h-32 rounded-full mx-auto mb-6 object-cover shadow-md"
            />
          )}
          <h2 className="text-3xl font-bold text-indigo-800 mb-8">
            Welcome, {user.username} 👋
          </h2>
          <div className="flex flex-col gap-4">
            <button
              onClick={() => setShowInfoModal(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 transition duration-300"
            >
              View Account Info
            </button>
            <button
              onClick={() => {
                clearUsers();
                nav("/");
              }}
              className="px-6 py-3 border border-red-500 text-red-500 rounded-xl hover:bg-red-50 transition duration-300"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>

      {/* Account Info Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-[90%] max-w-sm">
            <h2 className="text-xl font-bold text-indigo-700 mb-4">
              Personal Information
            </h2>
            <div className="text-left text-gray-700 space-y-2">
              <p>
                <span className="font-semibold">Name:</span> {user.username}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {user.email}
              </p>
              <p>
                <span className="font-semibold">Location:</span> {user.location}
              </p>
              <p>
                <span className="font-semibold">PhoneNum:</span> {user.phone}
              </p>
              <p>
                <span className="font-semibold">Dob:</span> {user.Dob}
              </p>
            </div>
            <div className="mt-6 text-right">
              <button
                onClick={() => setShowInfoModal(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
