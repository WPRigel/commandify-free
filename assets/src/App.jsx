import { useState, useEffect } from '@wordpress/element';
import { createPortal } from 'react-dom';
import CommandPalette from './components/CommandPalette';
import useKeyboard from './hooks/useKeyboard';

function App() {
    const [isOpen, setIsOpen] = useState(false);
    const [preferences, setPreferences] = useState(window.commandifyData?.preferences || {});

    // Get keyboard shortcut from preferences
    const keyboardShortcut = preferences.keyboard_shortcut || 'mod+k';

    useKeyboard({
        [keyboardShortcut]: (e) => {
            e.preventDefault();
            setIsOpen(prev => !prev);
        }
    }, true);

    return createPortal(
        <CommandPalette
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            preferences={preferences}
            setPreferences={setPreferences}
        />,
        document.body
    );
}

export default App;

