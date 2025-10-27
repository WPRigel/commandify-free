import { render } from '@wordpress/element';
import App from './App';
import './styles/main.scss';

const rootElement = document.getElementById( 'commandify-root' );

if ( rootElement ) {
	render( <App />, rootElement );
}

