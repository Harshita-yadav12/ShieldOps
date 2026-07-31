import { useEffect, useState } from "react";

import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";

import {
  getCurrentUser,
  updateProfile,
  changePassword
} from "../api/auth";
import { useNavigate } from "react-router-dom";

export default function Settings() {

  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");

  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [showPasswordModal, setShowPasswordModal] = useState(false);

const [currentPassword, setCurrentPassword] = useState("");

const [newPassword, setNewPassword] = useState("");

const [confirmPassword, setConfirmPassword] = useState("");

const [passwordMessage, setPasswordMessage] = useState("");



  useEffect(()=>{

    async function loadUser(){

      try{

        const data = await getCurrentUser();

        setUser(data);

        setName(
          data.full_name || ""
        );


      }
      catch(error){

        console.error(
          "Failed loading user",
          error
        );

      }

    }


    loadUser();


  },[]);





  async function handleSave(){


    try{


      setSaving(true);

      setMessage("");



      const updatedUser = await updateProfile(
        name
      );


      setUser(updatedUser);

      setName(
        updatedUser.full_name
      );


      setMessage(
        "Profile updated successfully"
      );


    }
    catch(error){


      console.error(error);


      setMessage(
        "Failed updating profile"
      );


    }
    finally{


      setSaving(false);


    }


  }
  async function handlePasswordChange(){

  if(newPassword !== confirmPassword){

    setPasswordMessage(
      "New passwords do not match"
    );

    return;
  }


  try{

    await changePassword(
      currentPassword,
      newPassword
    );


    setPasswordMessage(
      "Password changed successfully"
    );


    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

  }
  catch(error){

    setPasswordMessage(
      error.response?.data?.detail ||
      "Password change failed"
    );

  }

}
function handleLogout(){

  localStorage.removeItem(
    "access_token"
  );

  navigate("/login");

}




  return (

    <div
      className="
      flex
      min-h-screen
      bg-[#020617]
      text-white
      "
    >


      <Sidebar />



      <main
        className="
        flex-1
        p-8
        "
      >


        <Header />



        <section
          className="
          mt-8
          "
        >


          <h1
            className="
            text-4xl
            font-black
            "
          >
            Settings
          </h1>


          <p
            className="
            text-slate-400
            mt-2
            "
          >
            Manage your ShieldOps account and security preferences
          </p>


        </section>





        <section
          className="
          mt-8
          grid
          grid-cols-1
          lg:grid-cols-3
          gap-6
          "
        >



          {/* PROFILE */}


          <div
            className="
            bg-[#111827]
            border
            border-slate-800
            rounded-3xl
            p-6
            "
          >


            <h2
              className="
              text-2xl
              font-bold
              mb-6
              "
            >
              Profile Settings
            </h2>



            <label
              className="
              text-slate-400
              text-sm
              "
            >
              Name
            </label>


            <input

              value={name}

              onChange={(e)=>
                setName(e.target.value)
              }

              className="
              mt-2
              w-full
              bg-[#020617]
              border
              border-slate-700
              rounded-xl
              p-4
              text-white
              "

            />




            <label
              className="
              text-slate-400
              text-sm
              block
              mt-6
              "
            >
              Email
            </label>


            <input

              value={
                user?.email || ""
              }

              disabled

              className="
              mt-2
              w-full
              bg-[#020617]
              border
              border-slate-700
              rounded-xl
              p-4
              text-slate-400
              "

            />





            <label
              className="
              text-slate-400
              text-sm
              block
              mt-6
              "
            >
              Role
            </label>


            <input

              value={
                user?.role || ""
              }

              disabled

              className="
              mt-2
              w-full
              bg-[#020617]
              border
              border-slate-700
              rounded-xl
              p-4
              text-slate-400
              "

            />



          </div>







          {/* SECURITY */}


          <div
            className="
            bg-[#111827]
            border
            border-slate-800
            rounded-3xl
            p-6
            "
          >


            <h2
              className="
              text-2xl
              font-bold
              mb-6
              "
            >
              Security
            </h2>

          <div
onClick={()=>setShowPasswordModal(true)}
className="
bg-[#020617]
rounded-xl
p-5
mb-4
cursor-pointer
hover:border
hover:border-cyan-400
"
>

Change Password

</div>


            <div
              className="
              bg-[#020617]
              rounded-xl
              p-5
              mb-4
              flex
              justify-between
              "
            >

              <span>
                Two Factor Authentication
              </span>

              <span
                className="
                text-green-400
                "
              >
                Enabled
              </span>


            </div>





            <div
              className="
              bg-[#020617]
              rounded-xl
              p-5
              flex
              justify-between
              "
            >

              <span>
                Active Sessions
              </span>

              <span
                className="
                text-cyan-400
                "
              >
                1 Active
              </span>


            </div>



          </div>







          {/* PREFERENCES */}


          <div
            className="
            bg-[#111827]
            border
            border-slate-800
            rounded-3xl
            p-6
            "
          >


            <h2
              className="
              text-2xl
              font-bold
              mb-6
              "
            >
              Preferences
            </h2>



            <div
              className="
              bg-[#020617]
              rounded-xl
              p-5
              flex
              justify-between
              "
            >

              Dark Mode

              <span
                className="
                text-cyan-400
                "
              >
                Active
              </span>

            </div>




            <div
              className="
              bg-[#020617]
              rounded-xl
              p-5
              mt-4
              flex
              justify-between
              "
            >

              Notifications

              <span
                className="
                text-green-400
                "
              >
                ON
              </span>

            </div>




          </div>


        </section>





        <button

          onClick={handleSave}

          disabled={saving}

          className="
          mt-8
          bg-cyan-400
          text-black
          px-8
          py-3
          rounded-xl
          font-bold
          "

        >

          {
            saving
            ?
            "Saving..."
            :
            "Save Changes"
          }

        </button>
        <button

onClick={handleLogout}

className="
mt-4
bg-red-500
text-white
px-8
py-3
rounded-xl
font-bold
"

>

Logout

</button>



        {
          message &&

          <p
            className="
            mt-4
            text-cyan-400
            "
          >
            {message}
          </p>

        }
        {
showPasswordModal && (

<div
className="
fixed
inset-0
bg-black/70
flex
items-center
justify-center
"
>


<div
className="
bg-[#111827]
rounded-3xl
p-8
w-[400px]
"
>


<h2
className="
text-2xl
font-bold
mb-6
"
>
Change Password
</h2>


<input
type="password"
placeholder="Current password"
value={currentPassword}
onChange={(e)=>setCurrentPassword(e.target.value)}
className="
w-full
bg-[#020617]
border
border-slate-700
rounded-xl
p-3
mb-4
"
/>


<input
type="password"
placeholder="New password"
value={newPassword}
onChange={(e)=>setNewPassword(e.target.value)}
className="
w-full
bg-[#020617]
border
border-slate-700
rounded-xl
p-3
mb-4
"
/>


<input
type="password"
placeholder="Confirm new password"
value={confirmPassword}
onChange={(e)=>setConfirmPassword(e.target.value)}
className="
w-full
bg-[#020617]
border
border-slate-700
rounded-xl
p-3
mb-4
"
/>



<button
onClick={handlePasswordChange}
className="
bg-cyan-400
text-black
px-6
py-3
rounded-xl
font-bold
"
>
Update Password
</button>



<button
onClick={()=>setShowPasswordModal(false)}
className="
ml-4
text-slate-400
"
>
Cancel
</button>



{
passwordMessage &&

<p
className="
mt-4
text-cyan-400
"
>
{passwordMessage}
</p>

}


</div>


</div>

)
}

      </main>


    </div>

  );

}