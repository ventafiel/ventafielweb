type props = {
    OpenDialog: boolean
    CloseDialog: (isopen: boolean) => void
    
}

export const DialogViewApp = ({ OpenDialog, CloseDialog }: props) => {
    return (
        <div>
            <h2>View App Details</h2>
            <button onClick={() => CloseDialog(false)}>Close</button>
            <p>Dialog is {OpenDialog ? 'open' : 'closed'}</p>
            {/* App details go here */}
        </div>
    );
};

export default DialogViewApp;