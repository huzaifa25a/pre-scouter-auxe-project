import React, { createContext, useContext, useMemo, useState } from 'react';

interface ContentContextProps {
  selectedFileIds: string[];
  setSelectedFileIds: React.Dispatch<React.SetStateAction<string[]>>;
  FloatIconclicked: boolean;
  setFloatIconClicked: React.Dispatch<React.SetStateAction<boolean>>;
  showNewComponent: boolean;
  setShowNewComponent: React.Dispatch<React.SetStateAction<boolean>>;
  showCheckboxes: boolean;
  setShowCheckboxes: React.Dispatch<React.SetStateAction<boolean>>;
  shouldShowText: boolean;
  setShouldShowText: React.Dispatch<React.SetStateAction<boolean>>;
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  toggle: boolean;
  setToggle: React.Dispatch<React.SetStateAction<boolean>>;
}

const ContentContext = createContext<ContentContextProps | undefined>(
  undefined
);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [FloatIconclicked, setFloatIconClicked] = useState(false);
  const [showNewComponent, setShowNewComponent] = useState(false);
  const [toggle, setToggle] = useState<boolean>(false);
  const [showCheckboxes, setShowCheckboxes] = useState(false);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [shouldShowText, setShouldShowText] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Use useMemo to memoize the context value
  const contextValue = useMemo(
    () => ({
      FloatIconclicked,
      setFloatIconClicked,
      showNewComponent,
      setShowNewComponent,
      showCheckboxes,
      setShowCheckboxes,
      selectedFileIds,
      setSelectedFileIds,
      shouldShowText,
      setShouldShowText,
      isVisible,
      setIsVisible,
      toggle,
      setToggle,
    }),
    [
      FloatIconclicked,
      showNewComponent,
      showCheckboxes,
      selectedFileIds,
      shouldShowText,
      isVisible,
    ]
  );

  return (
    <ContentContext.Provider value={contextValue}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContentContext = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContentContext must be used within a ContentProvider');
  }
  return context;
};
