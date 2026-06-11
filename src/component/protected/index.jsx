import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { auth } from "../../firebase";
import Loader from "../loader";

const Protected = () => {
  // Aktif (oturumu açık olan) state'i
  const [user, setUser] = useState(undefined);

  //Aktif kullanıcı verisini al
  useEffect(() => {
    //onAuthStateChanged: Giriş ve çıkış durumlarında kullanıcı verisini getirir.
    onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
  }, []);

  //Kullanıcı verisi yükleniyorsa ekrana loader bas
  if (user === undefined) return <Loader />;

  // Kullanıcı oturumu kapalıysa: login sayfasına yönlendir
  // Navigate: Render sırasında yönlendirme yapmak için kullanılır
  // Replace: Yönlendirmeden önce bulunduğu sayfayı geçmişten sil.
  if (user === null) return <Navigate to="/login" replace />;

  // Kullanıcı oturumu açıksa: sayfayı göster
  // Outlet: Kapsayıcı route içerisinde alt route'un elementini gösterir
  // context: outlet component'ına prop gönderme yöntemi
  return <Outlet context={user} />;
};

export default Protected;
