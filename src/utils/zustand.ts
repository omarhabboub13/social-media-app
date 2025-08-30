import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware"; // Import the persist middleware
export interface users {
  username: string;
  email: string;
  location: string;
  phone: string;
  Dob:string;
}

interface market {
  users: users;
  addtousers: (users: users) => void;
  clearusers: () => void;
  isuser: () => boolean;
}

// Create the store with persistence using sessionStorage
const zusFav = create<market>()(
  persist(
    (set, get) => ({
      users: {
        username: "",
        email: "",
        location: "",
        phone: "",
        Dob: "",
      },
      addtousers: (userss) =>
        set(() => {
          return { users: userss };
        }),
      clearusers: () =>
        set(() => ({
          users: {
            username: "",
            email: "",
            location: "",
            phone: "",
            Dob: "",
          },
        })),
      isuser: () => get().users.email !== "",
    }),
    {
      name: "favorite-movies", // Key name in sessionStorage
      storage: createJSONStorage(() => localStorage), // Use sessionStorage as the storage
    }
  )
);

export default zusFav;
