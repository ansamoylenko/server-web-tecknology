import express from 'express';
import bodyParser from 'body-parser';
import { createReadStream } from 'fs';
import crypto from 'crypto';
import http from 'http';
import https from 'https';
import mongoose from 'mongoose';
import pug from 'pug';
import puppeteer from 'puppeteer';
import appSrc from './app.js';

const app = appSrc(express, bodyParser, createReadStream, crypto, http, mongoose, https, pug, puppeteer);

app.listen(process.env.PORT);
