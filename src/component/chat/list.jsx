import { useEffect, useRef, useState } from "react";
import {
  onSnapshot,
  collection,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import Message from "./message";
import Arrow from "./arrow";

//Veri tabanından verileri al
const List = ({ room }) => {
  const [messages, setMessages] = useState([]);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const audioRef = useRef(new Audio("/notify.mp3"));
  const prevMessagesLength = useRef(0);
  const lastMessageRef = useRef(null);

  useEffect(() => {
    //Abone olunacak collectionun referansını al
    const collectionRef = collection(db, "messages");

    //Kullanıcının bulunduğu odadaki mesajları filtrele ve tarihe göre sırala
    const q = query(
      collectionRef,
      where("room", "==", room),
      orderBy("createdAt", "asc")
    );

    //Messages collectionuna abone ol
    //Collection her değiştiğide güncel dökümanları getirir
    const unsub = onSnapshot(q, (snapshot) => {
      //Mesajların geçici olarak tutulduğu dizi
      const temp = [];

      //Her belgenin içerisindeki detaya erişip diziye aktarıyor
      snapshot.forEach((doc) => temp.push(doc.data()));
      //Mesaj verisini state e aktarır
      setMessages(temp);
    });

    //Kullanıcı sayfadan ayrılınca abonelik durur
    return () => unsub();
  }, []);

  //Her yeni mesaj geldiğnde çalıştır
  useEffect(() => {
    if (messages.length > 1) {
      //Gönderilen son mesaja eriş
      const lastMsg = messages.at(-1);

      //Kullanıcı yukarıdayken yeni mesaj gelirse
      if (messages.length > prevMessagesLength.current && !isAtBottom) {
        //Atılan son mesaj farklı kullanıcı tarafından atıldıysa
        if (lastMsg.author.id !== auth.currentUser.uid) {
          setUnreadCount((prev) => prev + 1);
        }
      }

      //Toplam mesaj sayısını referansa aktar
      prevMessagesLength.current = messages.length;

      if (lastMsg.author.id === auth.currentUser.uid) {
        //Eğer son mesajı aktif kullanıcı attıysa son mesaja odaklan
        scrollToBottom();
      } else if (isAtBottom) {
        //Eeğr son mesajı başka biri attıysa ve en aşağıdaysam son mesaja odaklan
        scrollToBottom();
      }
      playSound();
    }
  }, [messages]);

  //KAydırma anında çalışır
  const handleScroll = (e) => {
    // clientHeight: container'ın kullanıcı ekranındaki yüksekliği

    // scrollTop: Kullanıcı yukarıdan itibaren kaç px kaydırdı

    // scrollHeight: Tüm içeriği yüksekliği (gizli kısımlar dahil)

    const { scrollTop, clientHeight, scrollHeight } = e.target;

    //Kullanıcı sayfanın en altından 150px üstünde mi?
    setIsAtBottom(scrollTop + clientHeight >= scrollHeight - 150);
  };
  console.log(isAtBottom);

  //En aşağıya kaydır
  const scrollToBottom = () => {
    lastMessageRef.current.scrollIntoView();
    setUnreadCount(0);
  };

  //Bildirim sesini oynatır
  const playSound = () => {
    audioRef.current.currentTime = 0;
    audioRef.current.play();
  };

  return (
    <main
      onScroll={handleScroll}
      className="flex-1 p-3 flex flex-col gap-3 w-full overflow-y-auto overflow-x-hidden relative"
    >
      {messages.length < 1 ? (
        <div className="h-full grid place-items-center text-zinc-400">
          <p>Sohbete ilk mesajı gönderin</p>
        </div>
      ) : (
        messages.map((i, key) => <Message item={i} key={key} />)
      )}

      <div ref={lastMessageRef} />

      <Arrow
        isAtBottom={isAtBottom}
        scrollToBottom={scrollToBottom}
        unreadCount={unreadCount}
      />
    </main>
  );
};

export default List;
