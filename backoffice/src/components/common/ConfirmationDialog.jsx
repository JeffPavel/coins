import '../../css/grid.css';

const ConfirmationDialog = ({ open, data, onConfirm, onCancel }) => {
  if (!open) return null;

  // The overlay is now the root element
  return (
    <div 
      className="confirmation-dialog-overlay" 
      onClick={onCancel} // Allow clicking the background to cancel
    >
      <div 
        className="confirmation-dialog"
        onClick={(e) => e.stopPropagation()} // Prevent clicks inside the dialog from closing it
      >
        <h3>Confirm Change</h3>
        <p>
          Are you sure you want to change the value from{' '}
          <strong>{data.oldValue}</strong> to <strong>{data.newValue}</strong>?
        </p>
        <div className="dialog-buttons">
          <button onClick={onConfirm} className="btn-confirm">Confirm</button>
          <button onClick={onCancel} className="btn-cancel">Cancel</button>

        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;