const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const apiroutes = require('./routes');
const viewRoutes = require('./routes/view-routes');
const { ServerConfig, Logger, SessionConfig } = require('./config');
const { errorHandler } = require('./middlewares');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(expressLayouts);
app.set('layout', false);
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/axios', express.static(path.join(__dirname, '..', 'node_modules', 'axios', 'dist')));
app.use(SessionConfig.sessionMiddleware);

app.use('/', viewRoutes);
app.use('/api', apiroutes);
app.use(errorHandler);

const port = ServerConfig.PORT || 3000;
app.listen(port, () => {
    Logger.info(`Successfully started the server on port : ${port}`);
});
