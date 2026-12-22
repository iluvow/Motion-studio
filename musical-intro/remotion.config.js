import {Config} from '@remotion/cli/config';
// 브라우저를 내려받을 수 없는 환경에서는 BROWSER_PATH 로 지정
if (process.env.BROWSER_PATH) Config.setBrowserExecutable(process.env.BROWSER_PATH);
