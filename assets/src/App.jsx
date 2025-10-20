import { useState, useEffect } from '@wordpress/element';
import { createPortal } from 'react-dom';
import CommandPalette from './components/CommandPalette';
import useKeyboard from './hooks/useKeyboard';

function App() {
    const [isOpen, setIsOpen] = useState(false);

    useKeyboard({
        'mod+k': (e) => {
            e.preventDefault();
            setIsOpen(prev => !prev);
        }
    }, true);

    return createPortal(
        <CommandPalette isOpen={isOpen} onClose={() => setIsOpen(false)} />,
        document.body
    );
}

export default App;

