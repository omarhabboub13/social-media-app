import { useEffect, useRef, useState } from "react";
import { createSubDocument, getCollection, queryDocuments } from "../firestore";
import zustand from "./utils/zustand";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { Timestamp } from "firebase/firestore";
import EmojiPicker from "emoji-picker-react";

export default function Chats() {
  const currentUser = zustand((state) => state.users);
  const [otherUsers, setOtherUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      const allUsers = await getCollection("users");
      const filtered = allUsers.filter((u) => u.email !== currentUser.email);
      setOtherUsers(filtered);
    };
    fetchUsers();
  }, [currentUser.email]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedUser) return;
      const path = `users/${currentUser.email}/chats/${selectedUser.email}/messages`;
      const docs = await queryDocuments(path, [], "createdAt", "asc");

      const formattedMessages = docs.map((doc) => {
        const msg = doc;
        if (msg.createdAt instanceof Timestamp) {
          msg.createdAt = msg.createdAt.toDate();
        }
        return msg;
      });

      setMessages(formattedMessages);
    };

    fetchMessages();
  }, [selectedUser, currentUser.email]);

  const handleSend = async () => {
    if (message.trim() === "") return;

    const newMessage = {
      message,
      createdAt: new Date(),
      senderName: currentUser.email,
      receivername: selectedUser.email,
    };

    await createSubDocument(
      `users/${currentUser.email}/chats`,
      selectedUser.email,
      "messages",
      newMessage
    );

    await createSubDocument(
      `users/${selectedUser.email}/chats`,
      currentUser.email,
      "messages",
      newMessage
    );

    setMessages((prev) => [...prev, newMessage]);
    setMessage("");
    setShowEmojiPicker(false);
  };

  const handleEmojiClick = (emojiData: any) => {
    setMessage((prev) => prev + emojiData.emoji);
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "omar_habboub");
    formData.append("cloud_name", "dlzjvnrhe");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dlzjvnrhe/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      const imageUrl = data.secure_url;

      const newMessage = {
        message: "", // empty text
        image: imageUrl,
        createdAt: new Date(),
        senderName: currentUser.email,
        receivername: selectedUser.email,
      };

      await createSubDocument(
        `users/${currentUser.email}/chats`,
        selectedUser.email,
        "messages",
        newMessage
      );

      await createSubDocument(
        `users/${selectedUser.email}/chats`,
        currentUser.email,
        "messages",
        newMessage
      );

      setMessages((prev) => [...prev, newMessage]);
    } catch (error) {
      console.error("Image upload failed", error);
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!(timestamp instanceof Date) || isNaN(timestamp.getTime())) {
      return "Invalid Time";
    }

    const options: Intl.DateTimeFormatOptions = {
      hour: "numeric",
      minute: "numeric",
      hour12: true,
      day: "numeric",
      month: "short",
      year: "numeric",
    };

    return timestamp.toLocaleString("en-US", options);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Panel */}
      <div className="w-1/3 bg-white shadow-md p-4">
        <h2 className="text-xl font-semibold mb-4 text-indigo-800">Chats</h2>
        <ul className="space-y-2">
          {otherUsers.map((user) => (
            <li
              key={user.email}
              onClick={() => setSelectedUser(user)}
              className={`p-3 rounded-lg shadow transition cursor-pointer ${
                selectedUser?.email === user.email
                  ? "bg-indigo-100"
                  : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <p className="font-medium">{user.username}</p>
              <p className="text-sm text-gray-500">{user.location}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Right Panel */}
      <div className="w-2/3 bg-gray-50 p-6 border-l border-gray-300 flex flex-col">
        {selectedUser ? (
          <>
            {/* Header */}
            <div className="flex items-center mb-4 border-b pb-2">
              <button
                onClick={() => setSelectedUser(null)}
                className="w-9 h-9 flex items-center justify-center bg-indigo-100 text-indigo-700 rounded-full shadow hover:bg-indigo-200 transition mr-3"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold text-indigo-800">
                Chat with {selectedUser.username}
              </h2>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-2 mb-4 px-2">
              {messages.length === 0 ? (
                <div className="text-gray-400 text-center mt-20">
                  No messages yet...
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isSentByMe = msg.senderName === currentUser.email;
                  return (
                    <div
                      key={index}
                      className={`max-w-[70%] px-4 py-2 rounded-lg shadow ${
                        isSentByMe
                          ? "ml-auto bg-indigo-500 text-white text-right"
                          : "mr-auto bg-gray-200 text-black text-left"
                      }`}
                    >
                      {msg.message && <p>{msg.message}</p>}
                      {msg.image && (
                        <img
                          src={msg.image}
                          alt="Uploaded"
                          className="rounded mt-2 max-h-60"
                        />
                      )}
                      <span className="text-xs text-gray-500 block mt-1">
                        {formatTimestamp(msg.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input */}
            <div className="relative flex items-center space-x-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="text-xl px-2 py-2 rounded-lg hover:bg-gray-200 transition"
                title="Add emoji"
              >
                😊
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2 py-2 rounded-lg hover:bg-gray-200 transition"
                title="Attach photo"
              >
                <ImagePlus className="w-5 h-5 text-indigo-600" />
              </button>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                ref={fileInputRef}
                className="hidden"
              />
              <button
                onClick={handleSend}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                Send
              </button>
              {showEmojiPicker && (
                <div className="absolute bottom-14 right-16 z-10">
                  <EmojiPicker onEmojiClick={handleEmojiClick} />
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="text-gray-400 text-center mt-40">
            Select a user to start chatting...
          </div>
        )}
      </div>
    </div>
  );
}
