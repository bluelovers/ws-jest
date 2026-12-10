#!/usr/bin/env node

import { run } from '../index';
import { hideBin } from 'yargs/helpers';

void run(hideBin(process.argv));
