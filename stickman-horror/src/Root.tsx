import {Composition} from 'remotion';
import {FPS, Film, TOTAL} from './Film';
import {BED_TOTAL, Bed} from './Bed';
import {SWING_TOTAL, Swing, SwingThumb} from './Swing';
import {CROW_TOTAL, Crow, CrowThumb, CrowThumbViral, CrowViral, VIRAL_TOTAL} from './Crow';
import {FLOOR_TOTAL, Floor, FloorThumb} from './Floor';
import {BUS_TOTAL, Bus, BusThumb} from './Bus';
import {MEAL_TOTAL, Meal, MealThumb} from './Meal';
export const Root = () => (<>
  <Composition id="Film-16x9" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
  <Composition id="Film-9x16" component={Film} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="Bed-9x16" component={Bed} durationInFrames={BED_TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="Swing-9x16" component={Swing} durationInFrames={SWING_TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="SwingThumb" component={SwingThumb} durationInFrames={FPS} fps={FPS} width={1080} height={1920} />
  <Composition id="Crow-9x16" component={Crow} durationInFrames={CROW_TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="CrowThumbViral" component={CrowThumbViral} durationInFrames={30} fps={FPS} width={1080} height={1920} />
  <Composition id="Floor13" component={Floor} durationInFrames={FLOOR_TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="Floor13Thumb" component={FloorThumb} durationInFrames={30} fps={FPS} width={1080} height={1920} />
  <Composition id="FloorBus" component={Bus} durationInFrames={BUS_TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="FloorBusThumb" component={BusThumb} durationInFrames={30} fps={FPS} width={1080} height={1920} />
  <Composition id="FloorMeal" component={Meal} durationInFrames={MEAL_TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="FloorMealThumb" component={MealThumb} durationInFrames={30} fps={FPS} width={1080} height={1920} />
  <Composition id="CrowViral" component={CrowViral} durationInFrames={VIRAL_TOTAL} fps={FPS} width={1080} height={1920} />
  <Composition id="CrowThumb" component={CrowThumb} durationInFrames={FPS} fps={FPS} width={1080} height={1920} />
</>);
