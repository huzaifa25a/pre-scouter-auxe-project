import MoreVertIcon from '@mui/icons-material/MoreVert';
import React, { useEffect, useState } from 'react';
import Draggable from 'react-draggable';
// import { BE_HOST } from '../../../../environment';
import { getAccessToken } from '../../Background/backgroundApiRequests';
import { instances } from '../../env';
// import '../../Popup/index.css';
// import '../content.styles.css';
import { IconButton } from '@mui/material';
import { useContentContext } from '../Utils/ContentContextStore';
import FileList from './FileList';
import './style.css';

function MsFloatIcon(props: any) {
  // const { toggle, setToggle } = useNotebookContext();
  const [isDragging, setIsDragging] = useState(false);
  const [toggle, setToggle] = useState(false);
  const {
    FloatIconclicked,
    setFloatIconClicked,
    shouldShowText,
    setShouldShowText,
    isVisible,
    setIsVisible,
  } = useContentContext();
  const [msDocumentsCount, setMsDocumentsCount] = useState(0); // State for the document count

  const msTeamsIcon = chrome.runtime.getURL('/img/FloatNew.svg'); // Replace with the MS Teams icon URL
  const threeDots = chrome.runtime.getURL('/img/threeDots.svg'); // Replace with the three dots icon URL
  const disableFloatIcon = chrome.runtime.getURL('/img/disableMSButton.svg'); // Cross button icon

  const handleClick = (e: React.MouseEvent) => {
    if (isDragging) {
      console.log('Dragging, not clicking');
      return; // Prevent click if dragging
    }
    console.log('clicked');
    setFloatIconClicked(true); // Set to true when clicked
    props.setShowFileList(true); // Show the FileList component on click
  };

  useEffect(() => {
    const initializeState = async () => {
      const { MsToggle, isVisible } = await chrome.storage.local.get([
        'MsToggle',
        'isVisible',
      ]);

      setFloatIconClicked(false);
      setIsVisible(isVisible !== false); // default to true if not set
    };
    initializeState();

    // Listen for messages from popup
    const messageListener = (message: any) => {
      if (message.command === 'MsToggleOn') {
        setFloatIconClicked(message.toggleState);
        setIsVisible(message.isVisible);
      }
    };

    chrome.runtime.onMessage.addListener(messageListener);
    return () => chrome.runtime.onMessage.removeListener(messageListener);
  }, []);

  const handleCrossClick = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the parent click event from firing
    console.log('Cross button clicked');
    setFloatIconClicked(false);
    setIsVisible(false);
    await chrome.storage.local.set({ MsToggle: false, isVisible: false });
    const localvalue = await chrome.storage.local.get('MsToggle');
    console.log('localvalue', localvalue);
    setIsVisible(false); // Hide the component when the cross button is clicked
  };

  useEffect(() => {
    const getLocalValue = async () => {
      const { MsToggle, selectedFileIds } = await chrome.storage.local.get([
        'MsToggle',
        'selectedFileIds',
      ]);
      setFloatIconClicked(false);

      if (!selectedFileIds || selectedFileIds.length === 0) {
        setFloatIconClicked(false); // Reset Float Icon state when no files are selected
      }
    };

    getLocalValue();

    // Fetch the document count dynamically from the API
    const fetchDocumentsCount = async () => {
      try {
        const queryParams = new URLSearchParams(window.location.search);
        const searchQuery = queryParams.get('q');
        const accessToken = await getAccessToken();
        console.log('accessToken in the filelist', accessToken);
        const org = await chrome.storage.local.get('organization');
        const orgKey = org.organization as keyof typeof instances;
        const BE_HOST = instances[orgKey]?.BE_HOST;
        const response = await fetch(
          `${BE_HOST}/chat/ms-files?q=${searchQuery}`, // Replace with the API endpoint
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: accessToken,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch file data');
        }

        const result = await response.json();

        if (result.status === 'success' && Array.isArray(result.data)) {
          console.log('length is ', result.data.length);
          setMsDocumentsCount(result.data.length); // Update the document count
        } else {
          throw new Error(result.message || 'Invalid response format');
        }
      } catch (err: any) {
        console.error(err.message || 'An error occurred');
        setMsDocumentsCount(0); // Default to 0 if an error occurs
      }
    };

    fetchDocumentsCount();
  }, []);

  useEffect(() => {
    if (props.isHovered || FloatIconclicked) {
      const timeoutId = setTimeout(() => {
        setShouldShowText(true);
      }, 300); // 300ms matches the transition duration
      return () => clearTimeout(timeoutId); // Clean up timeout if state changes
    } else {
      setShouldShowText(false); // Hide text immediately when not hovered/clicked
    }
  }, [props.isHovered, FloatIconclicked]);

  if (props.showFileList) {
    return <FileList handleReset={props.handleReset} />; // Show FileList and reset FloatIcon on close
  }
  if (!isVisible) {
    return null;
  }

  return (
    <Draggable
      onStart={() => setIsDragging(false)} // Reset drag state at start
      onStop={() => {
        setTimeout(() => setIsDragging(false), 200); // Delay reset to allow drag detection
      }} // Delay reset to allow drag detection
      onDrag={() => setIsDragging(true)} // Set dragging to true while dragging
    >
      <div id="fIcn">
        <div style={{ position: 'relative' }}>
          {/* Cross Button */}
          <button className="cross-button">
            <img
              src={disableFloatIcon}
              alt="crossIcon"
              className="cross-icon"
              onClick={handleCrossClick} // Separate click handler for cross button
            />
            <div className="tooltip">
              Turn off internal MS Teams Suggestions
            </div>
          </button>
          <div
            className={`float-icon-container ${
              !isDragging && (props.isHovered || FloatIconclicked)
                ? 'expanded'
                : 'collapsed'
            }`}
            onClick={handleClick} // Make the entire div clickable
            onMouseLeave={() => props.setIsHovered(false)}
          >
            {/* MS Teams Icon */}
            {/* <img
            src={msTeamsIcon}
            alt="MS Teams Icon"
            className="ms-teams-icon"
          /> */}
            <svg
              width="55px"
              height="48px"
              viewBox="0 0 55 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ minWidth: '55px', minHeight: '48px' }}
              onMouseEnter={() => props.setIsHovered(true)}
            >
              <path
                d="M5.88616 7.6163C5.88616 3.68621 9.02467 0.500237 12.8962 0.500237H39.9618C41.7004 0.500237 43.3769 1.15604 44.6659 2.34033L52.4719 9.51229C53.9402 10.8613 54.7779 12.7779 54.7779 14.7883V40.3839C54.7779 44.314 51.6394 47.5 47.7679 47.5H12.8962C9.02467 47.5 5.88616 44.314 5.88616 40.3839V7.6163Z"
                fill="#1455D9"
              />
              <path
                d="M30.491 0.5H42.6992L47.3631 4.8303L53.4746 10.3466L54.7677 11.4871L54.9997 39.6106C55.0356 43.957 51.5746 47.4998 47.2929 47.4998H30.491V0.5Z"
                fill="#124DC3"
              />
              <path
                d="M5.88616 7.6163C5.88616 3.68621 9.02467 0.500237 12.8962 0.500237H39.9618C41.7004 0.500237 43.3769 1.15604 44.6659 2.34033L52.4719 9.51229C53.9402 10.8613 54.7779 12.7779 54.7779 14.7883V40.3839C54.7779 44.314 51.6394 47.5 47.7679 47.5H12.8962C9.02467 47.5 5.88616 44.314 5.88616 40.3839V7.6163Z"
                fill="#1455D9"
              />
              <path
                d="M30.491 0.5H42.6992L47.3631 4.8303L53.4746 10.3466L54.7677 11.4871L54.9997 39.6106C55.0356 43.957 51.5746 47.4998 47.2929 47.4998H30.491V0.5Z"
                fill="#124DC3"
              />
              <path
                d="M5.88175 10.9569H9.20116C10.6215 10.9569 11.773 12.1258 11.773 13.5676C11.773 15.0095 10.6215 16.1783 9.20116 16.1783H5.88175V10.9569Z"
                fill="white"
              />
              <path
                d="M0 13.5679C0 12.126 1.15144 10.9572 2.57181 10.9572H5.89122V16.1786H2.57181C1.15144 16.1786 0 15.0097 0 13.5679Z"
                fill="#1455D9"
              />
              <path
                d="M5.88603 21.7154H9.20544C10.6258 21.7154 11.7772 22.8842 11.7772 24.3261C11.7772 25.7679 10.6258 26.9368 9.20544 26.9368H5.88603V21.7154Z"
                fill="white"
              />
              <path
                d="M0.0046707 24.3263C0.0046707 22.8845 1.15611 21.7156 2.57648 21.7156H5.89588V26.937H2.57648C1.15611 26.937 0.0046707 25.7682 0.0046707 24.3263Z"
                fill="#1455D9"
              />
              <path
                d="M5.88185 32.4751H9.20135C10.6217 32.4751 11.7732 33.644 11.7732 35.0858C11.7732 36.5277 10.6217 37.6965 9.20135 37.6965H5.88185V32.4751Z"
                fill="white"
              />
              <path
                d="M0 35.0854C0 33.6436 1.15144 32.4747 2.57181 32.4747H5.89131V37.6961H2.57181C1.15144 37.6961 0 36.5273 0 35.0854Z"
                fill="#1455D9"
              />
              <g clip-path="url(#clip0_3110_13349)">
                <path
                  d="M35.5311 21.2499H42.7636C43.4469 21.2499 44.0008 21.8029 44.0008 22.4849V29.061C44.0008 31.5678 41.965 33.5999 39.4537 33.5999H39.4322C36.921 33.6003 34.8849 31.5684 34.8845 29.0616C34.8845 29.0614 34.8845 29.0612 34.8845 29.061V21.8954C34.8845 21.5389 35.174 21.2499 35.5311 21.2499Z"
                  fill="#F0F2F4"
                />
                <path
                  d="M40.419 19.95C42.0373 19.95 43.3492 18.6404 43.3492 17.025C43.3492 15.4095 42.0373 14.1 40.419 14.1C38.8007 14.1 37.4888 15.4095 37.4888 17.025C37.4888 18.6404 38.8007 19.95 40.419 19.95Z"
                  fill="#F0F2F4"
                />
                <path
                  d="M31.3041 19.9496C33.6417 19.9496 35.5367 18.058 35.5367 15.7246C35.5367 13.3912 33.6417 11.4996 31.3041 11.4996C28.9665 11.4996 27.0715 13.3912 27.0715 15.7246C27.0715 18.058 28.9665 19.9496 31.3041 19.9496Z"
                  fill="#DFE2E7"
                />
                <path
                  d="M36.9463 21.2499H25.0079C24.3327 21.2666 23.7986 21.8259 23.8143 22.4999V30.0002C23.72 34.0447 26.9255 37.401 30.9771 37.4999C35.0287 37.401 38.2341 34.0447 38.1399 30.0002V22.4999C38.1555 21.8259 37.6214 21.2666 36.9463 21.2499Z"
                  fill="#DFE2E7"
                />
                <path
                  opacity="0.1"
                  d="M31.6266 21.2499V31.7604C31.6233 32.2424 31.3307 32.6754 30.8842 32.8589C30.7421 32.919 30.5893 32.9499 30.4349 32.9499H24.3856C24.301 32.7354 24.2228 32.5209 24.1577 32.2999C23.9298 31.5541 23.8135 30.7787 23.8126 29.9989V22.4979C23.7969 21.825 24.3301 21.2666 25.0042 21.2499H31.6266Z"
                  fill="white"
                />
                <path
                  opacity="0.2"
                  d="M30.9754 21.2499V32.4104C30.9754 32.5645 30.9444 32.717 30.8842 32.8589C30.7004 33.3046 30.2666 33.5967 29.7838 33.5999H24.6917C24.581 33.3854 24.4768 33.1709 24.3856 32.9499C24.2945 32.7289 24.2228 32.5209 24.1577 32.2999C23.9298 31.5541 23.8135 30.7787 23.8126 29.9989V22.4979C23.7969 21.825 24.3301 21.2666 25.0042 21.2499H30.9754Z"
                  fill="white"
                />
                <path
                  opacity="0.2"
                  d="M30.9754 21.2499V31.1104C30.9704 31.7653 30.4398 32.295 29.7838 32.2999H24.1577C23.9298 31.5541 23.8135 30.7787 23.8126 29.9989V22.4979C23.7969 21.825 24.3301 21.2666 25.0042 21.2499H30.9754Z"
                  fill="white"
                />
                <path
                  opacity="0.2"
                  d="M30.3242 21.2499V31.1104C30.3193 31.7653 29.7886 32.295 29.1326 32.2999H24.1577C23.9298 31.5541 23.8135 30.7787 23.8126 29.9989V22.4979C23.7969 21.825 24.3301 21.2666 25.0042 21.2499H30.3242Z"
                  fill="white"
                />
                <path
                  opacity="0.1"
                  d="M31.6292 17.8898V19.9373C31.5185 19.9438 31.4143 19.9503 31.3036 19.9503C31.1929 19.9503 31.0887 19.9438 30.978 19.9373C30.7582 19.9227 30.5402 19.8879 30.3268 19.8333C29.0082 19.5216 27.9189 18.5985 27.3966 17.3503C27.3067 17.1407 27.237 16.9231 27.1882 16.7003H30.4375C31.0946 16.7028 31.6267 17.2339 31.6292 17.8898Z"
                  fill="white"
                />
                <path
                  opacity="0.2"
                  d="M30.9764 18.5422V19.9397C30.7566 19.9252 30.5386 19.8903 30.3253 19.8357C29.0066 19.524 27.9173 18.6009 27.395 17.3527H29.7848C30.4419 17.3552 30.9739 17.8863 30.9764 18.5422Z"
                  fill="white"
                />
                <path
                  opacity="0.2"
                  d="M30.9764 18.5422V19.9397C30.7566 19.9252 30.5386 19.8903 30.3253 19.8357C29.0066 19.524 27.9173 18.6009 27.395 17.3527H29.7848C30.4419 17.3552 30.9739 17.8863 30.9764 18.5422Z"
                  fill="white"
                />
                <path
                  opacity="0.2"
                  d="M30.3253 18.5422V19.8357C29.0066 19.524 27.9173 18.6009 27.395 17.3527H29.1336C29.7907 17.3552 30.3228 17.8863 30.3253 18.5422Z"
                  fill="white"
                />
                <path
                  d="M17.1936 17.3527H29.132C29.7912 17.3527 30.3256 17.8862 30.3256 18.5442V30.4613C30.3256 31.1193 29.7912 31.6527 29.132 31.6527H17.1936C16.5344 31.6527 16 31.1193 16 30.4613V18.5442C16 17.8862 16.5344 17.3527 17.1936 17.3527Z"
                  fill="white"
                />
                <text
                  className="float-icon-text"
                  x="23"
                  y="25"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  fill="#1457D9"
                  fontSize="11px"
                  fontWeight="600"
                  fontFamily="Roboto"
                >
                  {msDocumentsCount}
                </text>
              </g>
              <defs>
                <clipPath id="clip0_3110_13349">
                  <rect
                    width="28"
                    height="26"
                    fill="white"
                    transform="translate(16 11.5)"
                  />
                </clipPath>
              </defs>
            </svg>
            {/* Three Dots Icon */}
            {!FloatIconclicked && !props.isHovered && (
              <IconButton aria-label="more options" className="three-dots-icon">
                <MoreVertIcon style={{ color: '#8D97AA', cursor: 'grab' }} />
              </IconButton>
            )}
            <p className="space"></p>
            {/* Only show text if the div has fully expanded */}
            {!isDragging && shouldShowText && (
              <p className="document-count-text">
                {msDocumentsCount} internal MS Teams documents are found
              </p>
            )}
          </div>
        </div>
      </div>
    </Draggable>
  );
}

export default MsFloatIcon;
