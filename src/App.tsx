import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import Post from "./post";
import zustand from "./utils/zustand";
import { useNavigate } from "react-router-dom";
import { createDocument, createSubDocument, getCollection } from "../firestore";
import ClipLoader from "react-spinners/ClipLoader";

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const nav = useNavigate();
  const user = zustand((state) => state.users);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "omar_habboub");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dlzjvnrhe/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();
      setImageUrl(data.secure_url);
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  const generatePostID = () =>
    `post_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      const result = await getCollection("posts");
      setResults(result);
      setLoading(false);
    };
    fetchPosts();
  }, []);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
    setNewPostContent("");
    setImageUrl(null);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const post = {
      id: generatePostID(),
      User: user.username,
      email: user.email,
      location: user.location,
      content: newPostContent,
      photo: imageUrl,
    };
    await createDocument("posts", post, post.id);
    await createSubDocument("users", user.email, "myposts", post, post.id);
    setNewPostContent("");
    closeModal();
  };

  return (
    <div className="bg-gray-100 min-h-screen relative">
      {/* Navbar */}
      <nav className="w-full h-16 bg-indigo-800 flex items-center justify-between px-6 shadow-lg">
        <div></div>
        <div className="flex space-x-4">
          <button
            onClick={() => nav("/app")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Home
          </button>
          <button
            onClick={() => nav("/chats")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Chats
          </button>
          <button
            onClick={() => nav("/save")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Saved
          </button>
          <button
            onClick={() => nav("/Saved")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            MyPosts
          </button>
          <button
            onClick={() => nav("/personal")}
            className="text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Personal
          </button>
        </div>
      </nav>

      {/* Posts */}
      <div className="p-4">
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
              photo={s.photo} // 🔁 Update here to match `Post` expectations
            />
          ))
        ) : (
          <p className="text-center text-gray-600 mt-8">No posts to display.</p>
        )}
      </div>

      {/* Floating Plus Button */}
      <button
        className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg transition duration-200"
        onClick={openModal}
      >
        <Plus size={24} />
      </button>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Create New Post</h2>

            <textarea
              className="w-full border p-2 rounded-md mb-4"
              placeholder="What's on your mind?"
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
            />

            {/* Preview uploaded image */}
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Uploaded preview"
                className="mb-4 rounded-lg w-full max-h-64 object-cover"
              />
            )}

            <div className="flex items-center justify-between mb-4">
              <label className="flex items-center gap-1 text-sm text-blue-600 hover:underline cursor-pointer">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 7h2l2.293-2.293a1 1 0 011.414 0L10 7h4l2.293-2.293a1 1 0 011.414 0L20 7h1a1 1 0 011 1v11a2 2 0 01-2 2H4a2 2 0 01-2-2V8a1 1 0 011-1z"
                  />
                </svg>
                {uploading ? "Uploading..." : "Add Photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!newPostContent || uploading}
                className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
