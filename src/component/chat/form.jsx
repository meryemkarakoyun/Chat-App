import EmojiPicker from "emoji-picker-react";
import { useRef, useState } from "react";
import { db } from "../../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

const Form = ({ user, room }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const inputRef = useRef(null);

  const handleEmojiClick = (e) => {
    if (inputRef.current) {
      //Inputta imleçle yapılan seçimin başladığı konum
      const start = inputRef.current.selectionStart;

      //Inputta imleçle yapılan seçimin bittiği konum
      const end = inputRef.current.selectionEnd;

      //Seçili konuma emoji ekle
      setText(
        (prev) => prev.substring(0, start) + e.emoji + prev.substring(end)
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    // Verinin kaydedileceği kolleksiyonun referansını al
    const collectionRef = collection(db, "messages");
    // Temizle
    setText("");
    setIsOpen(false);
    // Mesaj belgesini kolleksiyonuna kaydet
    await addDoc(collectionRef, {
      text: text.trim(),
      room,
      author: {
        id: user.uid,
        name: user.displayName,
        photo: user.photoURL,
      },
      createdAt: serverTimestamp(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 border border-gray-200 shadow-lg flex justify-center gap-3"
    >
      <input
        ref={inputRef}
        value={text}
        type="text"
        placeholder="mesaj giriniz..."
        className="border border-gray-200 shadow-sm p-2 px-3 rounded-md w-1/2"
        onChange={(e) => setText(e.target.value)}
      />

      <div className="relative">
        <div className="absolute top-[-470px] right-[-140px]">
          <EmojiPicker open={isOpen} onEmojiClick={handleEmojiClick} />
        </div>
      </div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        className="btn text-base"
      >
        😂
      </button>

      <button
        type="submit"
        className="btn bg-black text-white disabled:brightness-75"
      >
        Gönder
      </button>
    </form>
  );
};

export default Form;
