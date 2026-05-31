import "./App.css";
import { useUser } from "./hooks/useUser";
import { useSupabase } from "./hooks/useSupabase";
import axios from "axios";

function App() {
  const { claims } = useUser();
  const supabase = useSupabase();
  return (
    <>
      {!claims && (
        <button
          onClick={async () => {
            await supabase.auth.signInWithWeb3({
              chain: "solana",
              statement: "I confirm I want to signin to prediction market v2",
            });
          }}
        >
          Login with Solana
        </button>
      )}
      {claims && (
        <>
        <button
          onClick={async () => {
           await supabase.auth.signOut()
             
          }}
        >
          Logout
        </button>

        <button onClick={async () => {
          await supabase.auth.getSession().then(({ data: { session } }) =>
          axios.post("http://localhost:3000/buy", {
          }, {
            headers: {
              Authorization: `Bearer ${session?.access_token}`
            }
          }).then((res) => {
            console.log(res.data)
          })
          )
        }}>Buy</button>
        </>
      )}
      
    </>
  );
}

export default App;
