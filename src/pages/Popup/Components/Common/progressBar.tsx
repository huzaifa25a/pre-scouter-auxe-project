import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import * as React from 'react';
import {
  currentFeatureEnum,
  RecordingType,
  useNotebookContext,
} from '../Utils/ContextStore';

export default function LinearDeterminate() {
  const {
    progressBar,
    setProgressBar,
    saveClicked,
    isRecording,
    activeProcessingFeature,
  } = useNotebookContext();

  async function getLocalStates() {
    const { ProgressBar } = await chrome.storage.local.get('ProgressBar');
    console.log('progressBar', progressBar);
    setProgressBar((prev) => {
      if (prev < ProgressBar) {
        return ProgressBar;
      } else {
        return prev;
      }
    });
  }
  React.useEffect(() => {
    if (saveClicked === 'Saving' || isRecording === RecordingType.recording) {
      getLocalStates();
    }
  }, []);

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.ProgressBar) {
      getLocalStates();
    }
  });

  return (
    <Box
      sx={{
        width: '100%',
        transform: 'translateX(0)',
      }}
      className="flex justify-center items-center"
    >
      <LinearProgress
        variant="determinate"
        value={progressBar}
        sx={{
          backgroundColor: '#D9D9D9', // Track color
          borderRadius: '8px', // Rounded corners for the track
          width:
            activeProcessingFeature === currentFeatureEnum.captureGoogleSearch
              ? '100%'
              : '100%',
          '& .MuiLinearProgress-bar': {
            backgroundColor: '#1457D9', // Progress bar color
            borderRadius: '8px', // Rounded corners for the bar
          },
        }}
      />
    </Box>
  );
}
