import {createClient} from "npm:@supabase/supabase-js@2";
import {useState, useEffect, useMemo} from "preact/hooks";
import {Session} from "npm:@supabase/supabase-js@2";

interface LoginProps{
  supabaseUrl: string;
  supabaseAnonKey: string;
}
export default function LoginButton({supabaseUrl, supabaseAnonKey}: LoginProps) {
  //Inicializamos supabase una sola vez. Fuera de las funciones
  const supabase = useMemo(() => createClient(supabaseUrl, supabaseAnonKey),[]);
  
  //Guardamos el estado de la sesión actual
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    //Pedimos la sesión actual a supabase
    supabase.auth.getSession().then(({data: {session}}) => {
      setSession(session);
    });
  const { data: {subscription}} = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session);
  });

  return() => subscription.unsubscribe();
}, []);
  
  const handleLogin = async () => {

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin, // Redirigir de vuelta a la página actual tras el login
      }
    });
    
    if (error) {
      console.error("Error iniciando sesión:", error.message);
      alert("Hubo un error al intentar iniciar sesión con Google.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if(session){
    return (
      <div class = "d-flex align-items-center">
          <span class = "text-white me-3"> Hola, {session.user.user_metadata.full_name}</span>
          <button onClick={handleLogout} class="btn btn-outline-light btn-sm fw-bold">
            Cerrar Sesión
          </button>
      </div>
    );
  }

  return (
    <button onClick={handleLogin} class="btn btn-light ms-2 text-primary fw-bold shadow-sm">
      <img 
        src="https://www.google.com/favicon.ico" 
        alt="Google Logo" 
        style="width: 16px; height: 16px; margin-right: 8px; margin-bottom: 2px;" 
      />
      Iniciar Sesión con Google
    </button>
  );
}
