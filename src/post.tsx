import { useEffect, useState } from "react";
import { ThumbsUp, MessageCircle, Bookmark } from "lucide-react";
import {
  createSubDocument,
  deleteSubDocument,
  getDocumentWithSubCollections,
  deleteDocument,
  getDocument,
} from "../firestore";
import zustand from "./utils/zustand";

function Post({ id, namee, email, location, content, photo }) {
  const [liked, setLiked] = useState(false);
  const [likesno, setLikesno] = useState(0);
  const [comments, setComments] = useState([]);
  const [commentsno, setCommentsno] = useState(0);
  const [comment, setComment] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [userPhotoURL, setUserPhotoURL] = useState<string | null>(null);
  const [postPhotoURL, setPostPhotoURL] = useState<string | null>(null);

  const user = zustand((state) => state.users);

  const getUserPhoto = async (email: string) => {
    try {
      const url = await getDocument("users", email);
      return url.photo;
    } catch (error) {
      console.error("Error getting user photo:", error);
      return null;
    }
  };

  const getPostPhoto = async (id: string) => {
    try {
      const doc = await getDocument("posts", id);
      return doc.image || null;
    } catch (error) {
      console.error("Error getting post photo:", error);
      return null;
    }
  };

  useEffect(() => {
    const fetchPostData = async () => {
      try {
        const pro = await getDocumentWithSubCollections("posts", `${id}`, [
          "likes",
          "comments",
        ]);
        setCommentsno(pro.comments?.length || 0);
        setLikesno(pro.likes?.length || 0);
        setComments(pro.comments || []);
        setLiked(pro.likes?.some((like) => like.email === user?.email));
      } catch (error) {
        console.error("❌ Error fetching post data:", error);
      }
    };

    const checkIfSaved = async () => {
      if (!user?.email) return;
      try {
        const userSavedData = await getDocumentWithSubCollections(
          "users",
          user.email,
          ["saved"]
        );
        const savedPosts = userSavedData?.saved || [];
        const isPostSaved = savedPosts.some((p) => p.id === id);
        setSaved(isPostSaved);
      } catch (err) {
        console.error("❌ Failed to check saved status", err);
      }
    };

    fetchPostData();
    checkIfSaved();

    if (email) {
      getUserPhoto(email).then((url) => {
        if (url) setUserPhotoURL(url);
      });
    }

    getPostPhoto(id).then((url) => {
      if (url) setPostPhotoURL(url);
    });
  }, [id, liked, comment, user?.email, email]);

  const saving = async () => {
    if (!user?.email) return;

    if (saved) {
      await deleteSubDocument("users", user.email, "saved", id);
      await deleteDocument("saved", user.email);
      setSaved(false);
    } else {
      await createSubDocument(
        "users",
        user.email,
        "saved",
        { id, namee, email, location, content },
        id
      );
      await createSubDocument(
        "saved",
        email,
        "postssaved",
        { id, namee, email, location, content },
        id
      );
      setSaved(true);
    }
  };

  const toggleLike = async () => {
    if (!user?.email) return;

    if (liked) {
      await deleteSubDocument("posts", `${id}`, "likes", user.email);
      setLiked(false);
    } else {
      await createSubDocument(
        "posts",
        `${id}`,
        "likes",
        { email: user.email },
        user.email
      );
      setLiked(true);
    }
  };

  const handleAddComment = async () => {
    if (!user?.email) {
      alert("You must be logged in to comment!");
      return;
    }
    if (!comment) {
      alert("Comment cannot be empty!");
      return;
    }

    const newComment = {
      comment,
      createdAt: new Date(),
      reviewerName: user.email,
    };

    await createSubDocument("posts", `${id}`, "comments", newComment);
    setComments([...comments, newComment]);
    setComment("");
    setCommentsno(commentsno + 1);
  };

  return (
    <div className="w-[90%] max-w-xl mx-auto mt-10 p-6 bg-white shadow-xl rounded-xl relative space-y-6">
      {/* User Info */}
      <div className="flex items-center space-x-4">
        {userPhotoURL && (
          <img
            src={userPhotoURL}
            alt="Profile"
            className="w-12 h-12 rounded-full object-cover shadow"
          />
        )}
        <div>
          <h2 className="text-lg font-semibold text-gray-800">{namee}</h2>
          <p className="text-sm text-gray-600">{location}</p>
          <p className="text-sm text-gray-500">
            <a
              href={`mailto:${email}`}
              className="hover:underline text-indigo-600"
            >
              {email}
            </a>
          </p>
        </div>
      </div>

      {/* Post Image */}
      {photo && (
        <img
          src={photo}
          alt="Post"
          className="w-full h-64 object-cover rounded-xl mt-4"
        />
      )}

      {/* Post Content */}
      <div className="text-gray-800 text-base whitespace-pre-line">
        {content}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center border-t pt-4">
        {/* Like */}
        <div className="flex flex-col items-center">
          <button
            onClick={toggleLike}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition ${
              liked
                ? "bg-indigo-100 text-indigo-800"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <ThumbsUp size={16} />
            {liked ? "Liked" : "Like"}
          </button>
          <span className="text-xs text-gray-500 mt-1">
            {likesno} {likesno === 1 ? "Like" : "Likes"}
          </span>
        </div>

        {/* Comments */}
        <div className="flex flex-col items-center">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
          >
            <MessageCircle size={16} />
            Comments
          </button>
          <span className="text-xs text-gray-500 mt-1">
            {commentsno} {commentsno === 1 ? "Comment" : "Comments"}
          </span>
        </div>

        {/* Save */}
        <div className="flex flex-col items-center">
          <button
            onClick={saving}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition ${
              saved
                ? "bg-indigo-100 text-indigo-800"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <Bookmark size={16} />
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Comments Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white w-[90%] max-w-md rounded-xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4 text-indigo-700">
              Add a Comment
            </h2>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your comment..."
              className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              rows={3}
            />

            <div className="flex justify-end gap-2 mb-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleAddComment();
                  setShowModal(false);
                }}
                className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Post Comment
              </button>
            </div>

            <div>
              <h3 className="text-md font-semibold text-gray-800 mb-2">
                Comments ({commentsno})
              </h3>
              {comments.length > 0 ? (
                <ul className="space-y-3">
                  {comments.map((c, index) => (
                    <li
                      key={index}
                      className="border border-gray-200 p-3 rounded-lg bg-gray-50"
                    >
                      <p className="text-sm text-gray-800">{c.comment}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {c.reviewerName}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No comments yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Post;
