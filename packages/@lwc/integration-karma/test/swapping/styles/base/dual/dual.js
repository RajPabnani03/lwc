import { LightningElement } from 'lwc';
import red from './red.css';
import blue from './blue.css';
import flex from './flex.css';
import grid from './grid.css';

export default class Dual extends LightningElement {
    static redStyle = red;
    static blueStyle = blue;
    static flexStyle = flex;
    static gridStyle = grid;
}
