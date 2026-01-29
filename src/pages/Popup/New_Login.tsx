// import axios from 'axios';
// import React, { useState } from 'react';
// import loginIcon from '../../assets/img/new_loginImg.svg';

// interface NewLoginProps {
//   setSbmtClicked: (clicked: string) => void;
// }

// const New_Login: React.FC<NewLoginProps> = (props) => {
//   const [email, setEmail] = useState('');
//   const [error, setError] = useState(''); // Error state

//   const handleContinue = async () => {
//     setError(''); // Reset error before making API call

//     try {
//       const resp = await axios.get(
//         `https://auxee-ca-gateway-qa-wus.orangerock-849186b3.westus.azurecontainerapps.io/api/auth/whoami?email=${email}`
//       );
//       console.log('API Response:', resp.data);

//       if (resp.data.organization === 'unknown') {
//         setError('Enter a valid email');
//         return;
//       }

//       await chrome.storage.local.set({ organization: resp.data.organization });
//       props.setSbmtClicked(resp.data.organization);

//       const org = await chrome.storage.local.get('organization');
//       console.log(org);
//       chrome.runtime.sendMessage({ command: 'gotInstance' });
//     } catch (error) {
//       console.error('Error fetching instance:', error);
//       setError('Failed to fetch organization. Try again.');
//     }
//   };

//   return (
//     <div className="w-[448px] h-auto min-w-[280px] max-w-[560px] top-[66px] left-[27px] rounded-2xl p-[16px] gap-[16px] bg-[#F1F5FE] shadow-[0px_20px_24px_-4px_rgba(0,0,0,0.08),_0px_8px_8px_-4px_rgba(0,0,0,0.03)]">
//       <div className="w-auto h-auto rounded-[8px] px-[16px] pt-[8px] pb-[24px] gap-[24px] bg-[#FFFFFF]">
//         {/* Login Required Container */}
//         <div className="flex flex-col items-start w-auto h-auto pl-[0px] mb-[20px]">
//           <div className="flex flex-row items-center w-[416px] h-auto p-[16px] pl-[0px] gap-[8px]">
//             <div className="flex flex-row items-center gap-[16px]">
//               <img src={loginIcon} alt="Login-icon" />
//               <h2 className="font-roboto font-semibold text-[18px] leading-[25px] text-[#323843]">
//                 Login Required
//               </h2>
//             </div>
//           </div>
//           <div className="w-[416px] h-auto pr-[22px] pl-[38px] pb-[16px] gap-[16px]">
//             <h4 className="font-roboto font-normal text-[14px] leading-[24px] text-[#323843]">
//               You must login to your Auxee account to use this functionality.
//             </h4>
//           </div>
//         </div>

//         {/* Entering Email Address */}
//         <div className="flex flex-col items-start w-auto h-auto pb-[16px]">
//           <div className="relative w-[384px]">
//             <div className="absolute -top-3 left-3 px-1 bg-white">
//               <label
//                 htmlFor="email"
//                 className="font-roboto font-normal text-[12px] leading-[24px] spacing-[0.5px] text-[#0D0D0D] peer-focus:text-[#1457D9]"
//               >
//                 Email address
//               </label>
//             </div>
//             <input
//               className="peer w-full h-[56px] rounded-[4px] border-[#E5E7EB] py-[4px] px-[16px] border-[1px] gap-[10px] font-roboto font-normal tracking-wide text-base focus:outline-none focus:border-[#1457D9] focus:ring-1 focus:ring-[#1457D9] transition-colors text-[#647086]"
//               id="email"
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="olivia.right@prescouter.com"
//             />
//             <label
//               htmlFor="email"
//               className="absolute -top-3 left-3 px-1 bg-white font-roboto font-normal text-[12px] leading-[24px] spacing-[0.5px] transition-colors peer-focus:text-[#1457D9] text-[#0D0D0D]"
//             >
//               Email address
//             </label>
//           </div>
//           <div className="flex flex-row items-start w-[384px] h-[20px] pt-[4px] px-[16px]">
//             <p
//               className={`font-roboto font-normal text-[12px] leading-[24px] spacing-[0.5px] ${
//                 error ? 'text-[#D9534F]' : 'text-[#647086]'
//               }`}
//             >
//               {error || 'Use your work email'}
//             </p>
//           </div>
//         </div>

//         {/* Continue Button */}
//         <div className="flex flex-col items-end w-auto h-auto gap-[10px]">
//           <button
//             onClick={handleContinue}
//             className="w-auto h-[40px] px-[24px] py-[10px] gap-[5px] bg-[#1457D9] rounded-full hover:bg-[#1246B5] font-roboto font-medium text-[14px] leading-[21px] text-white transition-colors"
//           >
//             Continue
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default New_Login;
import axios from 'axios';
import React, { useState } from 'react';
import infoIcon from '../../assets/img/i-icon.svg'; // Import the 'i' icon
import loginIcon from '../../assets/img/new_loginImg.svg';

interface NewLoginProps {
  setSbmtClicked: (clicked: string) => void;
}

const New_Login: React.FC<NewLoginProps> = (props) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState(''); // Error state

  const handleContinue = async () => {
    setError(''); // Reset error before making API call

    try {
      const resp = await axios.get(
        `https://auxee-ca-gateway-qa-wus.orangerock-849186b3.westus.azurecontainerapps.io/api/auth/whoami?email=${email}`
      );
      console.log('API Response:', resp.data);

      if (resp.data.organization === 'unknown') {
        setError('Please enter valid email address');
        return;
      }

      await chrome.storage.local.set({ organization: resp.data.organization });
      props.setSbmtClicked(resp.data.organization);

      const org = await chrome.storage.local.get('organization');
      console.log(org);
      chrome.runtime.sendMessage({ command: 'gotInstance' });
    } catch (error) {
      console.error('Error fetching instance:', error);
      setError('Failed to fetch organization. Try again.');
    }
  };

  return (
    <div className="w-[448px] h-auto min-w-[280px] max-w-[560px] top-[66px] left-[27px] rounded-2xl p-[16px] gap-[16px] bg-[#F1F5FE] shadow-[0px_20px_24px_-4px_rgba(0,0,0,0.08),_0px_8px_8px_-4px_rgba(0,0,0,0.03)]">
      <div className="w-auto h-auto rounded-[8px] px-[16px] pt-[8px] pb-[24px] gap-[24px] bg-[#FFFFFF]">
        {/* Login Required Container */}
        <div className="flex flex-col items-start w-auto h-auto pl-[0px] mb-[20px]">
          <div className="flex flex-row items-center w-[416px] h-auto p-[16px] pl-[0px] gap-[8px]">
            <div className="flex flex-row items-center gap-[16px]">
              <img src={loginIcon} alt="Login-icon" />
              <h2 className="font-roboto font-semibold text-[18px] leading-[25px] text-[#323843]">
                Login Required
              </h2>
            </div>
          </div>
          <div className="w-[416px] h-auto pr-[22px] pl-[38px] pb-[16px] gap-[16px]">
            <h4 className="font-roboto font-normal text-[14px] leading-[24px] text-[#323843]">
              You must login to your Auxee account to use this functionality.
            </h4>
          </div>
        </div>

        {/* Entering Email Address */}
        <div className="flex flex-col items-start w-auto h-auto pb-[16px]">
          <div className="relative w-[384px]">
            <div className="absolute -top-3 left-3 px-1 bg-white">
              <label
                htmlFor="email"
                className={`font-roboto font-normal text-[12px] leading-[24px] spacing-[0.5px] peer-focus:text-[#1457D9] text-[#0D0D0D] ${
                  error && 'text-[#D81D24] peer-focus:text-[#D81D24]'
                }`}
              >
                Email address
              </label>
            </div>
            <div>
              <input
                className={`peer w-full h-[56px] rounded-[4px] py-[4px] px-[16px] border-[1px] gap-[10px] font-roboto font-normal tracking-wide text-base focus:outline-none transition-colors ${
                  error
                    ? 'border-[#D81D24] focus:border-[#D81D24] focus:ring-1 focus:ring-[#D81D24] text-[#647086]'
                    : 'border-[#8D97AA] focus:border-[#1457D9] focus:ring-1 focus:ring-[#1457D9] text-[#647086]'
                }`}
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(''); // Reset error when user starts typing
                }}
                onBlur={() => {
                  if (!email) setError(''); // Reset error when input loses focus if empty
                }}
                placeholder="olivia.right@prescouter.com"
              />
              {error ? (
                <img
                  src={infoIcon}
                  alt="Info-icon"
                  className="absolute right-3 w-[24px] h-[24px] top-[16px]"
                />
              ) : null}
              <label
                htmlFor="email"
                className={`absolute -top-3 left-3 px-1 bg-white font-roboto font-normal text-[12px] leading-[24px] spacing-[0.5px] transition-colors text-[#0D0D0D] peer-focus:text-[#1457D9] ${
                  error && 'text-[#D81D24] peer-focus:text-[#D81D24] '
                }`}
              >
                Email address
              </label>
            </div>
          </div>
          <div className="flex flex-row items-start w-[384px] h-[20px] pt-[4px] px-[16px]">
            <p
              className={`font-roboto font-normal text-[12px] leading-[24px] spacing-[0.5px] ${
                error ? 'text-[#D81D24]' : 'peer-focus:text-[#0D0D0D] '
              }`}
            >
              {error || 'Use your work email'}
            </p>
          </div>
        </div>

        {/* Continue Button */}
        <div className="flex flex-col items-end w-auto h-auto gap-[10px]">
          <button
            onClick={handleContinue}
            className="w-auto h-[40px] px-[24px] py-[10px] gap-[5px] bg-[#1457D9] rounded-full hover:bg-[#1246B5] font-roboto font-medium text-[14px] leading-[21px] text-white transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default New_Login;
