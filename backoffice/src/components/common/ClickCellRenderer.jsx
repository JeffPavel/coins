import { useState } from 'react';

const ClickCellRenderer = ({ value, data }) => {
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    console.log('Clicked cell data:', data); // Access full row data
    setClicked(true);
  };

  return (
    <div onClick={handleClick} style={{ cursor: 'pointer' }}>
      {clicked ? 'Clicked!' : value}
    </div>
  );
};

export default ClickCellRenderer;