const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');
const React = require('react');
const { createRoot } = require('react-dom/client');
const { act } = React;
const { JSDOM } = require('jsdom');

test('fallback search debounces, cancels stale requests and skips command/submenu views', async () => {
    const dom = new JSDOM('<div id="root"></div>');
    global.window = dom.window;
    global.document = dom.window.document;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    const requests = [];
    const exports = {};
    vm.runInNewContext(babel.transformSync(fs.readFileSync('assets/src/hooks/useContentSearch.js', 'utf8'), {
        plugins: ['@babel/plugin-transform-modules-commonjs'], configFile: false, babelrc: false,
    }).code, {
        exports, require: () => React, AbortController, setTimeout, clearTimeout,
        window: { commandifyData: { apiUrl: '/commandify/v1', nonce: 'fixture' } },
        fetch: (url, options) => new Promise(resolve => requests.push({ url, options, resolve })),
    });
    let state;
    function Harness({ query, enabled = true }) {
        state = exports.default(query, enabled);
        return null;
    }
    const root = createRoot(document.getElementById('root'));
    const render = async (query, enabled = true) => act(async () => root.render(React.createElement(Harness, { query, enabled })));
    const wait = async () => act(async () => new Promise(resolve => setTimeout(resolve, 330)));
    try {
        await render('ab'); await wait(); assert.equal(requests.length, 0);
        await render('x'.repeat(201)); await wait(); assert.equal(requests.length, 0);
        await render('command', false); await wait(); assert.equal(requests.length, 0);
        await render('old phrase'); await render('new phrase'); await wait();
        assert.equal(requests.length, 1);
        assert.match(requests[0].url, /new%20phrase/);
        assert.equal(requests[0].options.headers['X-WP-Nonce'], 'fixture');
        await render('latest phrase');
        assert.equal(requests[0].options.signal.aborted, true);
        await act(async () => requests[0].resolve({ ok: true, json: async () => [{ title: 'Stale' }] }));
        assert.equal(state.results.length, 0);
        await wait();
        await act(async () => requests[1].resolve({ ok: true, json: async () => [{ title: 'Latest' }] }));
        assert.equal(state.results[0].title, 'Latest');
        assert.equal(state.loading, false);
        await render('latest phrase', false);
        assert.equal(state.results.length, 0);
        await render('failed phrase'); await wait();
        await act(async () => requests[2].resolve({ ok: false }));
        assert.equal(state.failed, true);
        await render(''); assert.equal(state.failed, false);
    } finally {
        await act(async () => root.unmount());
        dom.window.close();
        delete global.window; delete global.document; delete global.IS_REACT_ACT_ENVIRONMENT;
    }
});
