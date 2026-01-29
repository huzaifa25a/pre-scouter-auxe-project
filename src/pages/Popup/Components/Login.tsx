import React, { useEffect, useState } from 'react';
import googleIcon from '../../../assets/img/google-icon.svg';
import loginIcon from '../../../assets/img/login-icon.svg';
import microsoftIcon from '../../../assets/img/microsoft-icon.svg';
import { instances } from '../../env';
import { googleAuth, microSoftAuth } from './Utils/ApiRequests';
interface State {
  accessToken: string;
  nameOfUser: string;
  emailOfUser: string;
  picture: string | null;
  sub: string;
  provider: string;
}

interface Props {
  setState: React.Dispatch<React.SetStateAction<State>>;
}

function Login(props: Props) {
  const [VERSION, setVERSION] = useState('');
  // Function to handle the login process
  const handleLogin = async (provider: string) => {
    try {
      // Call googleAuth/microsoftAuth function to get user details
      if (provider === 'google') {
        const { googleAccessToken, nameOfUser, emailOfUser, picture, sub } =
          await googleAuth();
        console.log(
          'googleAccessToken, nameOfUser, emailOfUser, picture, sub ',
          googleAccessToken,
          '\n=====\n',
          nameOfUser,
          emailOfUser,
          picture,
          sub
        );
        // If Google authentication was successful, update parent component state
        if (googleAccessToken && nameOfUser) {
          props.setState({
            accessToken: googleAccessToken,
            nameOfUser: nameOfUser,
            emailOfUser: emailOfUser,
            picture: picture || null,
            sub: sub,
            provider: provider,
          });
        }
      } else if (provider === 'microsoft') {
        const { googleAccessToken, nameOfUser, emailOfUser, picture, sub } =
          await microSoftAuth();
        console.log(
          'googleAccessToken, nameOfUser, emailOfUser, picture, sub ',
          googleAccessToken,
          '\n=====\n',
          nameOfUser,
          emailOfUser,
          picture,
          sub
        );
        // If Google authentication was successful, update parent component state
        if (googleAccessToken && nameOfUser) {
          props.setState({
            accessToken: googleAccessToken,
            nameOfUser: nameOfUser,
            emailOfUser: emailOfUser,
            picture: picture || null,
            sub: sub,
            provider: provider,
          });
        }
      }
    } catch (error) {
      console.error('Google authentication error:', error);
      // Handle error (e.g., show error message to user)
    }
  };

  useEffect(() => {
    (async () => {
      const org = await chrome.storage.local.get('organization');
      const orgKey = org.organization as keyof typeof instances; // ✅ Type assertion
      setVERSION(instances[orgKey]?.VERSION); // Safe access
      console.log(VERSION);
    })();
  }, []);

  return (
    <div className="!hidden">
      {/* Login card */}
      <div className="grid grid-cols-12 bg-white px-4 py-4 rounded-lg ">
        {/* Login icon */}
        <div className="col-span-1 mt-[5px] mb-4">
          <img src={loginIcon} alt="loginIcon" />
        </div>
        {/* Login details */}
        <div className="col-span-11 flex flex-col items-start justify-center">
          <h3 className="text-black font-semibold text-lg mb-4">
            Login Required
          </h3>
          <p className="text-black font-normal text-sm">
            You must login to your Knowledge Accelerator account to use this
            functionality.
          </p>
        </div>
      </div>

      <div>
        {/* <div className="flex"> */}
        {VERSION !== 'EMERGENT' && (
          <button
            onClick={() => handleLogin('google')}
            className="bg-white w-[266px]  border border-[#D0D5DD] h-10 mt-[16px] ml-[75px] rounded-lg font-roboto text-[16px] font-semibold leading-6 flex items-center justify-start space-x-2"
          >
            <img
              src={googleIcon}
              alt="Google Icon"
              className="w-5 h-5 ml-[32px]"
            />
            <span>Continue with Google</span>
          </button>
        )}
        {/* </div> */}
        <button
          onClick={() => handleLogin('microsoft')}
          className="bg-white border border-[#D0D5DD] w-[266px] h-10 mt-[16px] ml-[75px] rounded-lg font-roboto text-[16px] font-semibold leading-6 flex items-center justify-start space-x-2"
        >
          <img
            src={microsoftIcon}
            alt="Google Icon"
            className="w-5 h-5 ml-[32px]"
          />
          <span>Continue with Microsoft</span>
        </button>
      </div>
    </div>
  );
}

export default Login;
