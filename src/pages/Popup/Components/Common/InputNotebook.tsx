import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Divider, MenuItem, TextField } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Popover from '@mui/material/Popover';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import * as React from 'react';
// import { FRONTEND_HOST } from '../../../../../environment';
import { instances } from '../../../env';
import {
  createNewNotebookPage,
  getNotebooksRequest,
} from '../Utils/ApiRequests';
import {
  currentFeatureEnum,
  PopupHeightFullType,
  useNotebookContext,
} from '../Utils/ContextStore';

import './tailwind.css';

interface Notebook {
  pageId: string;
  pageName: string;
  cardId: string;
  cardName: string;
  ownerName: string;
  collaborators: [
    {
      userId: string;
      name: string;
      role: string;
    }
  ];
  // webPageCards?: WebPageCard[];
}

const EmptyIcon = () => <React.Fragment />;

export default function InputNotebook(props: { currentFeature: string }) {
  const {
    adjustClicked,
    saveClicked,
    selectedNotebooks,
    isRecording,
    popupHeightFull,
    setpopupHeightFull,
    setErrorScreen,
    setSelectedNotebooks,
  } = useNotebookContext();
  const [notebooks, setNotebooks] = React.useState<Notebook[]>([]);
  const [newNotebookTitle, setNewNotebookTitle] = React.useState<string>('');
  const [showNewNotebookInput, setShowNewNotebookInput] =
    React.useState<boolean>(false);
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
    null
  );
  const [activeSelectIndex, setActiveSelectIndex] = React.useState<
    number | null
  >(null);
  // const [isOpen, setisOpen] = React.useState(false);
  const RemoveIcon = chrome.runtime.getURL('/img/removeNotebook-icon.svg');
  const notebookLink = chrome.runtime.getURL('/img/notebookLink-icon.svg');
  const openNotebookIcon = chrome.runtime.getURL('/img/openNotebook-icon.svg');
  const people1 = chrome.runtime.getURL('/img/people1-icon.svg');
  const people2 = chrome.runtime.getURL('/img/people2-icon.svg');
  // Fetch notebooks when the component mounts
  React.useEffect(() => {
    const fetchNotebooks = async () => {
      console.log('props.currentFeature====>', props.currentFeature);
      if (props.currentFeature === 'internalFiles') {
        await chrome.storage.local.set({
          currentFeature: currentFeatureEnum.internalFiles,
        });
        // alert('internalFiles');
      }

      if (props.currentFeature === currentFeatureEnum.internalFiles) {
        await chrome.storage.local.set({
          currentFeature: currentFeatureEnum.internalFiles,
        });
      }

      console.log(
        'await chrome.storage.local.get([`selectedNotebooks_${props.currentFeature}`,])',
        await chrome.storage.local.get([
          `selectedNotebooks_${props.currentFeature}`,
        ])
      );
      try {
        console.log('props.currentFeature', props.currentFeature);
        if (props.currentFeature === 'Capture Google search') {
          await chrome.storage.local.set({
            currentFeature: currentFeatureEnum.captureGoogleSearch,
          });
          console.log('GOOGLE_SEARCH_SCRAPPING');
        }
        let currentFeature = 'WEB_PAGE_SCRAPING';
        if (props.currentFeature === 'Capture Google search') {
          currentFeature = 'GOOGLE_SEARCH_SCRAPPING';
        } else if (props.currentFeature === 'Record web activity') {
          currentFeature = 'AI_SUGGESTION';
        } else if (props.currentFeature === 'internalFiles') {
          currentFeature = 'FILES';
        }
        await chrome.storage.local.set({
          cfeature: currentFeature,
        });
        const notebooksList: Notebook[] | String = await getNotebooksRequest(
          currentFeature
        );

        const storageKey = `selectedNotebooks_${props.currentFeature}`;
        await chrome.storage.local.set({ [storageKey]: notebooksList[0] });
        console.log(
          'await chrome.storage.local.get([`selectedNotebooks_${props.currentFeature}`,])=====>',
          await chrome.storage.local.get([
            `selectedNotebooks_${props.currentFeature}`,
          ])
        );
        const notebook1234 = await chrome.storage.local.get(
          'selectedNotebooks_Capture web page'
        );
        console.log('notebook12334', notebook1234);
        const storedData = await chrome.storage.local.get([storageKey]);
        setSelectedNotebooks(
          storedData[storageKey] ? [storedData[storageKey]] : []
        );

        setSelectedNotebooks(
          storedData[storageKey] ? [storedData[storageKey]] : []
        );
        console.log('notebooksList', notebooksList);
        if (notebooksList === 'failed') {
          setNotebooks([]);
          return;
        } else if (Array.isArray(notebooksList)) {
          setNotebooks([...notebooksList]);
          const tabs = await chrome.tabs.query({
            active: true,
            currentWindow: true,
          });
          console.log('tabs[0].url', tabs[0].url);
          if (tabs[0].url) {
            const url = new URL(tabs[0].url);
            const pageId = url.searchParams.get('pageId');
            console.log('pageId', pageId); // This will log "456"
            let defaultNotebook: Notebook | undefined;
            if (pageId) {
              defaultNotebook = notebooksList.find(
                (page) => page.pageId === pageId
              );
            }
            console.log('defaultNotebook----->', defaultNotebook);
            if (
              tabs[0].url?.includes('pageId=') &&
              props.currentFeature === 'Capture Google search' &&
              defaultNotebook
            ) {
              // if (tabs[0].url) {
              // If found, save it to chrome storage
              setSelectedNotebooks([
                {
                  label: defaultNotebook.pageName,
                  pageId: defaultNotebook.pageId,
                  cardId: defaultNotebook.cardId || null,
                  cardName: defaultNotebook.cardName || '',
                },
              ]);
              console.log('dssssssssss', selectedNotebooks);
              await chrome.storage.local.set({
                [`selectedNotebooks_${props.currentFeature}_pageId`]: [
                  {
                    label: defaultNotebook.pageName,
                    pageId: defaultNotebook.pageId,
                    cardId: defaultNotebook.cardId || null,
                    cardName: defaultNotebook.cardName || '',
                  },
                ],
              });

              console.log(
                'Selected notebook has been set:',
                defaultNotebook.pageName,
                '\n',
                `selectedNotebooks_${props.currentFeature}_pageId`
              );
            } else if (!tabs[0].url?.includes('pageId=')) {
              await chrome.storage.local.set({
                [`selectedNotebooks_${props.currentFeature}_pageId`]: false,
              });
              const storedNotebooks = await chrome.storage.local.get([
                `selectedNotebooks_${props.currentFeature}`,
              ]);
              if (props.currentFeature === 'internalFiles') {
                let lastStoredNotebook = await chrome.storage.local.get([
                  `selectedNotebooks_${props.currentFeature}`,
                ]);
                lastStoredNotebook =
                  storedNotebooks[`selectedNotebooks_${props.currentFeature}`];
                console.log('lastStoredNotebook', lastStoredNotebook);
              }
              let lastStoredNotebook =
                storedNotebooks[`selectedNotebooks_${props.currentFeature}`];
              console.log('lastStoredNotebook', lastStoredNotebook);
              // check local if notebook present in the DB or it is removed
              if (lastStoredNotebook && lastStoredNotebook.length > 0) {
                let checkedNotebook = notebooksList.find(
                  (notebook) =>
                    notebook.pageId === lastStoredNotebook[0].pageId &&
                    notebook.cardId === lastStoredNotebook[0].cardId
                );

                if (!checkedNotebook) {
                  checkedNotebook = notebooksList.find(
                    (notebook) =>
                      notebook.pageId === lastStoredNotebook[0].pageId
                  );
                }
                ///change
                else if (notebooksList.length === 1) {
                  const singleNotebook = notebooksList[0];
                  setSelectedNotebooks([
                    {
                      label: singleNotebook.pageName,
                      pageId: singleNotebook.pageId,
                      cardId: singleNotebook.cardId || null,
                      cardName: singleNotebook.cardName || '',
                    },
                  ]);
                  await chrome.storage.local.set({
                    [`selectedNotebooks_${props.currentFeature}`]: [
                      {
                        label: singleNotebook.pageName,
                        pageId: singleNotebook.pageId,
                        cardId: singleNotebook.cardId || null,
                        cardName: singleNotebook.cardName || '',
                      },
                    ],
                  });
                  console.log(
                    'Only one notebook present. Automatically selected:\n',
                    singleNotebook
                  );
                  return; // Exit as no further action is required.
                }

                console.log('checkedNotebook ===>', checkedNotebook);
                // Set the first notebook as the default selected notebook
                console.log('lastStoredNotebook', lastStoredNotebook);
                if (checkedNotebook) {
                  const saveButtonState = await chrome.storage.local.get(
                    'saveButtonState'
                  );
                  let notebook;
                  if (saveButtonState.saveButtonState === 'Saving') {
                    notebook = lastStoredNotebook;
                  } else {
                    notebook = [
                      {
                        label: checkedNotebook.pageName,
                        pageId: checkedNotebook.pageId,
                        cardId: checkedNotebook.cardId,
                      },
                    ];
                  }
                  setSelectedNotebooks(notebook);
                  await chrome.storage.local.set({
                    [`selectedNotebooks_${props.currentFeature}`]: notebook,
                  });
                  console.log(
                    '------------- LOCAL -----------\n',
                    await chrome.storage.local.get([
                      `selectedNotebooks_${props.currentFeature}`,
                    ])
                  );
                } else {
                  const defaultNotebook = notebooksList[0];
                  let notebook = [
                    {
                      label: defaultNotebook.pageName,
                      pageId: defaultNotebook.pageId,
                      cardId: defaultNotebook.cardId || null,
                      cardName: defaultNotebook.cardName || '',
                    },
                  ];
                  setSelectedNotebooks(notebook);
                }
              } else {
                const defaultNotebook = notebooksList[0];
                setSelectedNotebooks([
                  {
                    label: defaultNotebook.pageName,
                    pageId: defaultNotebook.pageId,
                    cardId: defaultNotebook.cardId || null,
                    cardName: defaultNotebook.cardName || '',
                  },
                ]);
                await chrome.storage.local.set({
                  [`selectedNotebooks_${props.currentFeature}`]: [
                    {
                      label: defaultNotebook.pageName,
                      pageId: defaultNotebook.pageId,
                      cardId: defaultNotebook.cardId || null,
                    },
                  ],
                });
                const getfeature = await chrome.storage.local.get(
                  'currentFeature'
                );
                console.log('getfeature', getfeature);
                const getactiveProcessingFeature =
                  await chrome.storage.local.get('activeProcessingFeature');
                if (
                  getactiveProcessingFeature.activeProcessingFeature !==
                    'GOOGLE_SEARCH_SCRAPPING' &&
                  props.currentFeature === 'Capture Google search'
                ) {
                  await chrome.storage.local.set({
                    activeProcessingFeature: 'GOOGLE_SEARCH_SCRAPPING',
                  });
                  console.log('not gsearch');
                }
                console.log(
                  'getactiveProcessingFeature',
                  getactiveProcessingFeature
                );

                console.log(
                  '------------ DEFAULT ------------\n',
                  await chrome.storage.local.get([
                    `selectedNotebooks_${props.currentFeature}`,
                  ])
                );
              }
            }
          }
        }
      } catch (error) {
        console.error('Error fetching notebooks:', error);
      }
    };
    fetchNotebooks();
  }, []);

  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    index: number
  ) => {
    setAnchorEl(event.currentTarget);
    setActiveSelectIndex(index);
    console.log('More options clicked for index:', index);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setActiveSelectIndex(null);
    console.log('Popover closed');
  };

  const handleNotebookCopy = async () => {
    if (activeSelectIndex === null) {
      return;
    }
    console.log(selectedNotebooks[activeSelectIndex]);
    const activeNoteboook = selectedNotebooks[activeSelectIndex];
    // Check if selectedNotebook is actually a SelectedNotebook
    if (typeof activeNoteboook === 'string') {
      // Handle the case where it's a string, if necessary
      return;
    }
    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    const FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
    const { pageId } = activeNoteboook;
    const url = `${FRONTEND_HOST}page/`;
    navigator.clipboard.writeText(`${url + pageId}`);
  };

  const handleNotebookOpen = async () => {
    console.log('00000');
    if (activeSelectIndex === null) {
      return;
    }
    console.log('this one', selectedNotebooks[activeSelectIndex]);
    const activeNoteboook = selectedNotebooks[activeSelectIndex];
    console.log('activeNoteboook', activeNoteboook);
    // Check if selectedNotebook is actually a SelectedNotebook
    if (typeof activeNoteboook === 'string') {
      // Handle the case where it's a string, if necessary
      return;
    }
    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    const FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
    const { pageId } = activeNoteboook;
    const url = `${FRONTEND_HOST}page/`;
    window.open(`${url + pageId}`);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;
  console.log('---', id);

  const handleChange =
    (index: number) => async (event: SelectChangeEvent<string>) => {
      // setisOpen(false);
      const value = event.target.value;
      console.log('Selected value:', value, 'for index:', index);

      const [pageId, cardId] = value.split('|');

      if (pageId === 'new') {
        setShowNewNotebookInput(true);
        setSelectedNotebooks((prev) => {
          console.log('prevprev', prev);
          return prev.filter((_, i) => i !== index);
        });
      } else {
        const selectedNotebook = notebooks.find(
          (notebook) => notebook.pageId === pageId
        );

        if (selectedNotebook) {
          const updatedSelectedNotebooks = [...selectedNotebooks];
          updatedSelectedNotebooks[index] = {
            label: selectedNotebook.pageName,
            pageId: selectedNotebook.pageId,
            cardId: cardId || '',
            cardName:
              notebooks?.find((card) => card.cardId === cardId)?.cardName || '',
          };
          console.log('Updated selected notebooks:', updatedSelectedNotebooks);

          setSelectedNotebooks(updatedSelectedNotebooks);
          setShowNewNotebookInput(false);
          console.log(
            '00000000--->',
            selectedNotebooks,
            '\n===',
            updatedSelectedNotebooks
          );
          await chrome.storage.local.set({
            [`selectedNotebooks_${props.currentFeature}`]: [
              // ...selectedNotebooks,
              ...updatedSelectedNotebooks,
            ],
          });
          console.log(
            '[`selectedNotebooks_${props.currentFeature}`]',
            await chrome.storage.local.get([
              `selectedNotebooks_${props.currentFeature}`,
            ])
          );
        }
      }
    };

  const getInitials = (fullName: string) => {
    if (!fullName) return '';

    const firstInitial = fullName.trim().charAt(0) || '';
    return firstInitial.toUpperCase();
  };

  const handleNewNotebookTitleChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setNewNotebookTitle(event.target.value);
    console.log('New notebook title changed:', event.target.value);
  };

  const handleSaveNewNotebook = async () => {
    if (newNotebookTitle.trim()) {
      const newNotebookResp = await createNewNotebookPage(newNotebookTitle);
      console.log('newNotebookResp', newNotebookResp);
      const newNotebook: Notebook = {
        pageId: newNotebookResp._id,
        pageName: newNotebookResp.title,
        cardId: '',
        cardName: '',
        ownerName: '',
        collaborators: [
          {
            userId: '',
            name: '',
            role: '',
          },
        ],
        // webPageCards: [],
      };
      console.log('Saving new notebook:', newNotebook);
      setNotebooks([...notebooks, newNotebook]);
      const updatedSelectedNotebooks = [
        ...selectedNotebooks,
        {
          label: newNotebookTitle,
          pageId: newNotebook.pageId,
          cardId: '',
          cardName: '',
        },
      ];
      setSelectedNotebooks(updatedSelectedNotebooks);
      setNewNotebookTitle('');
      setShowNewNotebookInput(false);
      await chrome.storage.local.set({
        [`selectedNotebooks_${props.currentFeature}`]: [
          ...selectedNotebooks,
          {
            label: newNotebookTitle,
            pageId: newNotebook.pageId,
            cardId: '',
            cardName: '',
          },
        ],
      });
    }
  };

  const handleAddAnotherSelect = async () => {
    const currentFeature = await chrome.storage.local.get('cfeature');
    const notebooksList: Notebook[] = await getNotebooksRequest(
      currentFeature.cfeature
    );
    // setisOpen(true);
    const uniquePageIds = [...new Set(notebooksList.map((obj) => obj.pageId))];

    setSelectedNotebooks([
      ...selectedNotebooks,
      {
        label: 'new',
        pageId: uniquePageIds[selectedNotebooks.length],
        cardId: null,
        cardName: '',
      },
    ]);
    console.log('Added another select for notebooks');
  };

  const handlePopoverAction = (action: string) => {
    if (action === 'remove' && activeSelectIndex !== null) {
      console.log('Removing notebook at index:', activeSelectIndex);
      setSelectedNotebooks((prev) =>
        prev.filter((_, i) => i !== activeSelectIndex)
      );
    }
    handleClose();
  };
  const colorPalette = [
    '#81BEF0',
    '#EBD9AD',
    '#E0A585',
    '#EBADBC',
    '#E5B2D6',
    '#BAADEB',

    '#B3DCE5',
    '#B2E5DE',
  ];

  // Function to get color based on index or userId
  const getColor = (index: number) => colorPalette[index % colorPalette.length];

  // set popup height on select click
  // const selectClickHandle = () => {
  //   console.log('selectClickHandle');
  //   console.log('!popupHeightFull', !popupHeightFull);
  //   setpopupHeightFull(!popupHeightFull);
  // };

  return (
    <Box sx={{ minWidth: 120, zIndex: 9999999 }}>
      <Box>
        {selectedNotebooks.map((selectedNotebook, index) => (
          <FormControl
            key={`${index}-${selectedNotebook.pageId}`}
            fullWidth
            sx={{ marginBottom: 2 }}
          >
            <InputLabel
              id={`select-label-${index}`}
              style={{
                backgroundColor: '#ffffff',
                padding: '0 6px',
                fontSize: '12px',
                fontFamily: 'Roboto',
                lineHeight: '18px',
                fontWeight: '400',
                color:
                  popupHeightFull === PopupHeightFullType.full
                    ? '#1457D9'
                    : '#485060',
              }}
            >
              Saving to
            </InputLabel>
            <Select
              // open={isOpen}
              style={{ border: '1px solid #B9BFCB', borderRadius: '4px' }}
              onOpen={() => {
                // setisOpen(true);

                setpopupHeightFull(PopupHeightFullType.full);
              }}
              onClose={() => setpopupHeightFull(PopupHeightFullType.normal)}
              disabled={saveClicked === 'Saving'}
              IconComponent={EmptyIcon}
              labelId={`select-label-${index}`}
              id={`select-${index}`}
              value={
                typeof selectedNotebook === 'string'
                  ? ''
                  : `${selectedNotebook.pageId}|${selectedNotebook.cardId}`
              }
              label="Saving"
              onChange={handleChange(index)}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 190,
                    zIndex: 2147483647,
                    maxWidth: '348px',
                    position: 'fixed',
                    left: '1312px',
                    // paddingBottom: '45px',
                  },
                },
                sx: {
                  '&& .Mui-selected': {
                    backgroundColor: '#EDEDED !important',
                    '&& .Mui-focused': {
                      // border: '#1457D9',
                      border: 'pink',
                    },
                  },
                },
              }}
              sx={{
                // Apply red border color in normal state (unfocused)
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#B9BFCB !important', // Default border color (normal state)
                },
                // Change border color to #1457D9 when focused
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#1457D9 !important', // Border color when focused
                  color: '#1457D9',
                },
                // Optional: Add border color on hover (hover state)
                // '&:hover .MuiOutlinedInput-notchedOutline': {
                //   borderColor: '#1457D9 !important', // Border color on hover
                // },
              }}
              renderValue={(value) => {
                const [pageId, cardId] = value.split('|');
                const selectedNotebook = notebooks.find(
                  (notebook) => notebook.pageId === pageId
                );
                if (!selectedNotebook) {
                  console.log('77777777777');
                  return 'Saving To ';
                }
                let card;
                if (cardId) {
                  card = notebooks?.find((page) => page.cardId === cardId);
                }
                const collaboratorsToShow =
                  selectedNotebook.collaborators.slice(0, 2); // Show the first 3 collaborators

                return (
                  <div className="flex items-center justify-between w-full">
                    <span
                      style={{
                        color: '#323843',
                        font: 'Roboto',
                        // marginLeft: '20px',
                        fontSize: '16px',
                        fontWeight: '500',
                        lineHeight: '24px',
                      }}
                      title={selectedNotebook.pageName}
                    >
                      {selectedNotebook.pageName.length > 20
                        ? selectedNotebook.pageName.slice(0, 20) + '...'
                        : selectedNotebook.pageName}
                    </span>

                    <div className="flex items-center ml-[40px]">
                      {collaboratorsToShow.map((collaborator, index) => {
                        const initials = getInitials(collaborator.name);
                        return (
                          <div
                            key={collaborator.userId}
                            className="flex items-center justify-center text-white rounded-full"
                            style={{
                              backgroundColor: getColor(index), // Dynamic background color for each collaborator
                              width: '30px',
                              height: '30px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              color: 'black',
                              marginLeft: index !== 0 ? '-10px' : '0px', // Adjust margin to prevent overlap
                            }}
                            title={collaborator.name} // Tooltip for full name
                          >
                            {initials}
                          </div>
                        );
                      })}

                      {/* Show "+N" for additional collaborators */}
                      {selectedNotebook.collaborators.length > 3 && (
                        <div
                          className="flex items-center justify-center text-white bg-[#8D97AA] rounded-full"
                          style={{
                            width: '30px',
                            height: '30px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            marginLeft: '-10px', // Adjust the margin to prevent overlap with previous initials
                          }}
                          title={`+${
                            selectedNotebook.collaborators.length - 3
                          } more`} // Tooltip for count
                        >
                          +{selectedNotebook.collaborators.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }}
              endAdornment={
                <Button
                  className="relative"
                  onClick={(e) => handleClick(e, index)}
                  id="more-vert-button"
                >
                  {/* {popupHeightFull === PopupHeightFullType.full && (
                    <ArrowDropDownIcon
                      className="absolute right-0"
                      style={{ color: '#79849B' }}
                    />
                  )}
                  {popupHeightFull === PopupHeightFullType.normal && (
                    <MoreVertIcon
                      className="absolute right-0"
                      style={{ color: '#79849B' }}
                    />
                  )} */}
                  {popupHeightFull === PopupHeightFullType.full ? (
                    <ArrowDropDownIcon
                      className="absolute right-0"
                      style={{ color: '#79849B' }}
                    />
                  ) : (
                    <MoreVertIcon
                      className="absolute right-0"
                      style={{ color: '#79849B' }}
                    />
                  )}
                </Button>
              }
            >
              {/* <List style={{ maxHeight: '200px', overflowY: 'auto' }}> */}
              {/* <ListSubheader> */}
              {notebooks
                .filter(
                  (notebook, index, self) =>
                    index ===
                    self.findIndex((n) => n.pageName === notebook.pageName)
                )
                .map((notebook) => (
                  <MenuItem
                    key={`${index}${notebook.pageId}`}
                    value={`${notebook.pageId}|${notebook.cardId}`}
                    className={`text-base font-normal text-black flex justify-start h-12 w-[372px] !py-[1.5px] !px-3 !mb-[2px] ${
                      props.currentFeature === 'internalFiles'
                        ? 'max-w-[342px]'
                        : ''
                    }`}
                  >
                    <div className="relative flex flex-col items-start w-full ">
                      <p className="font-normal text-base leading-[21px]">
                        {notebook.pageName.length > 26
                          ? notebook.pageName.slice(0, 26) + '...'
                          : notebook.pageName}
                      </p>
                      {/* <p className="text-sm leading-[21px] font-normal text-[#79849B]">
                        {notebook.cardName}
                      </p> */}

                      {/* Collaborators Display */}
                      <div className="flex justify-end w-full absolute">
                        {/* Display first 2 collaborators */}
                        {notebook.collaborators
                          .slice(0, 2)
                          .map((collaborator, index) => (
                            <div
                              key={collaborator.userId}
                              className="flex items-center justify-center text-white rounded-full"
                              style={{
                                backgroundColor: getColor(index), // Dynamic background color
                                marginRight: '-6px',
                                width: '30px',
                                height: '30px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                color: 'black',
                              }}
                              title={collaborator.name} // Tooltip for full name
                            >
                              {getInitials(collaborator.name)}
                            </div>
                          ))}

                        {/* Show "+N" for remaining collaborators */}
                        {notebook.collaborators.length > 2 && (
                          <div
                            className="flex items-center justify-center text-white bg-[#8D97AA] rounded-full"
                            style={{
                              marginRight: '-6px',
                              width: '30px',
                              height: '30px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                            title={`+${notebook.collaborators.length - 2} more`} // Tooltip for count
                          >
                            +{notebook.collaborators.length - 2}
                          </div>
                        )}
                      </div>
                    </div>
                  </MenuItem>
                ))}
              {/* </List> */}
              {/* </ListSubheader> */}
              <Divider
                style={
                  props.currentFeature !== 'internalFiles'
                    ? {
                        position: 'sticky', // keep at the bottom
                        bottom: '48px',
                        backgroundColor: 'white', // ensure it doesn’t get covered
                      }
                    : {
                        position: 'sticky', // keep at the bottom
                        bottom: '37px',
                        backgroundColor: 'white',
                      }
                }
              />
              <MenuItem
                style={
                  props.currentFeature !== 'internalFiles'
                    ? {
                        position: 'sticky', // keep at the bottom
                        bottom: 0,
                        backgroundColor: 'white', // ensure it doesn’t get covered
                      }
                    : {
                        position: 'sticky', // keep at the bottom
                        bottom: '-1px',
                        backgroundColor: 'white',
                      }
                }
                value="new"
              >
                Create New Notebook
              </MenuItem>
            </Select>
          </FormControl>
        ))}
      </Box>
      {showNewNotebookInput && (
        <Box
          id="fIcn"
          style={{
            border: '1px solid #B9BFCB',
            borderRadius: '4px',
            height: '60px',
            // display: 'flex',
            // justifyContent: 'center',
            margin: '-5px 0 10px 0',
          }}
          sx={{ marginTop: 2 }}
        >
          <TextField
            style={{
              padding: '18px',
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#323843',
              fontWeight: '500',
            }}
            label={
              <span style={{ backgroundColor: '#ffffff', padding: '0 4px' }}>
                New Notebook Title
              </span>
            }
            variant="outlined"
            fullWidth
            value={newNotebookTitle}
            onChange={handleNewNotebookTitleChange}
            onBlur={handleSaveNewNotebook}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSaveNewNotebook();
              }
            }}
            autoFocus
          />
        </Box>
        // <FloatingLabelInput />
      )}
      {!adjustClicked ||
        (props.currentFeature !== currentFeatureEnum.recordWebActivity && (
          <Button
            disabled={saveClicked === 'Saving'}
            className="group !text-[#8D97AA] font-medium text-sm hover:!text-[#1042A8] hover:!bg-transparent max-w-[272px]"
            // sx={{ marginTop: 2 }}
            onClick={handleAddAnotherSelect}
          >
            <span className="mr-[11px] w-[14] h-[14] leading-[21px]">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 8H0V6H6V0H8V6H14V8H8V14H6V8Z"
                  className="fill-[#8D97AA] group-hover:fill-[#1042A8]"
                />
              </svg>
            </span>{' '}
            Add to Another Notebook
          </Button>
        ))}
      {saveClicked === 'Saving' ? null : (
        <Popover
          id={id}
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          className="top-[614px] left-[1142px] z-[2147483647]"
        >
          <Box
            sx={{
              width: '255px',
              height: selectedNotebooks.length > 1 ? '168px' : 'auto',
              zIndex: '2147483647',
              top: '614px',
              left: '1142px',
            }}
          >
            <MenuItem
              className="text-base font-normal text-[#323843]"
              onClick={handleNotebookOpen}
            >
              <img
                className="stroke-[#323843] hover:text-[#1457D9] mr-[14.25px]"
                src={openNotebookIcon}
                alt="Open Notebook"
                style={{ marginRight: '12px' }}
              />
              Open Notebook
            </MenuItem>
            <MenuItem
              className="text-base font-normal text-[#323843]"
              onClick={handleNotebookCopy}
            >
              <img
                className="stroke-[#323843] hover:text-[#1457D9] mr-[14.25px]"
                src={notebookLink}
                alt="Copy notebook link"
                style={{ marginRight: '11px' }}
              />
              Copy notebook link
            </MenuItem>
            {selectedNotebooks.length <= 1 ? (
              <MenuItem
                disabled={true}
                className="text-base font-normal text-[#323843]"
              >
                <img
                  src={RemoveIcon}
                  alt="Remove"
                  style={{ marginRight: '19px' }}
                />
                Remove
              </MenuItem>
            ) : (
              <MenuItem
                className="text-base font-normal text-[#323843]"
                onClick={() => handlePopoverAction('remove')}
              >
                <img
                  className="stroke-[#323843] hover:text-[#1457D9] mr-[14.25px]"
                  src={RemoveIcon}
                  alt="Remove"
                  style={{ marginRight: '19px' }}
                />
                Remove
              </MenuItem>
            )}
          </Box>
        </Popover>
      )}
    </Box>
  );
}
