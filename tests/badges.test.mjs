import {test} from 'node:test';import assert from 'node:assert/strict';import {badgeMarkup} from '../badges.mjs';
test('badge list is restricted to known labels and three decorations',()=>{let html=badgeMarkup('creator',['clown','beta_tester','vip','sound_producer','<script>']);assert.match(html,/CREATOR/);assert.match(html,/ШУТНИК/);assert.doesNotMatch(html,/ПРОДЮСЕР|<script>/)});
test('badges do not duplicate primary role',()=>{assert.equal((badgeMarkup('vip',['vip']).match(/VIP/g)||[]).length,2)});
