import { useState, useEffect } from "react";
import zustand from "./utils/zustand";
import { getDocumentWithSubCollections } from "../firestore";
import Post from "./post";
import { useNavigate } from "react-router-dom";
import ClipLoader from "react-spinners/ClipLoader";

function Save() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();
  const user = zustand((state) => state.users);

  useEffect(() => {
    const fetchSavedPosts = async () => {
      if (!user?.email) return;

      setLoading(true);
      const result = await getDocumentWithSubCollections("users", user.email, [
        "saved",
      ]);
      setResults(result.saved || []);
      setLoading(false);
    };

    fetchSavedPosts();
  }, [user]);

  return (
    <div>
      {/* Navbar */}
      <nav className="w-full h-16 bg-indigo-800 flex items-center justify-between px-6 shadow-lg">
        <div></div>
        <div className="flex space-x-4">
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
            className="text-white px-4 py-2 rounded hover:bg-indigo-700 transition duration-200"
          >
            Personal
          </button>
        </div>
      </nav>

      {/* Saved Posts */}
      <div className="bg-gray-100 min-h-screen p-4">
        {loading ? (
          <div className="flex justify-center items-center mt-20">
            <ClipLoader color="#4F46E5" size={50} />
          </div>
        ) : results.length > 0 ? (
          results.map((s) => (
            <Post
              key={s.id}
              id={s.id}
              namee={s.User}
              location={s.location}
              content={s.content}
              email={s.email}
              image={s.image}
            />
          ))
        ) : (
          <p className="text-center text-gray-600 mt-8">
            No saved posts found.
          </p>
        )}
      </div>
    </div>
  );
}

export default Save;
