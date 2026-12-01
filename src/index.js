const express = require('express');
const apiroutes = require('./routes');
const { ServerConfig, Logger } = require('./config');
const { errorHandler } = require('./middlewares');

const app = express();

app.use(express.json());
app.use('/api', apiroutes);
app.use(errorHandler);

const port = ServerConfig.PORT || 3000;
app.listen(port, () => {
    Logger.info(`Successfully started the server on port : ${port}`);
});
