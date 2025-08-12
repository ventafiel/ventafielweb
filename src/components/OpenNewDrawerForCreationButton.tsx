import IconButton from '@mui/material/IconButton';
import PlussIcon from '@mui/icons-material/Add';

type Props = {
  onClick: (isOpen: boolean) => void;
};

const OpenNewDrawerForCreationButton = ({ onClick }: Props) => {
  const handleClick = () => {
    onClick(true);
  };

  return (
    <div>
      <IconButton  color="primary" onClick={handleClick}>
        <PlussIcon/>
      </IconButton>

    </div>
  );
};

export default OpenNewDrawerForCreationButton;