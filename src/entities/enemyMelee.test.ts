import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createEnemy,
  damageEnemy,
  getEnemyMeleeHitRadii,
  isWithinEnemyMeleeRange,
  updateEnemyMeleeContact,
} from './Enemy.ts';

describe('Enemy melee close-range radius & windup delay', () => {
  it('requires very close distance (tightened radius) rather than outer AABB brush', () => {
    const enemy = createEnemy('mana_husk', 100, 380); // 14x20 -> center (107, 390)
    // Player 14x24 positioned so outer boxes barely overlap (12px center-to-center < 14px old AABB)
    const brushingPlayer = { x: 112, y: 376, width: 14, height: 24 }; // center (119, 388) -> dx = 12px
    const { radiusX } = getEnemyMeleeHitRadii(enemy, brushingPlayer);
    assert.ok(radiusX <= 9, `Expected tightened melee radiusX <= 9, got ${radiusX}`);
    assert.equal(
      isWithinEnemyMeleeRange(enemy, brushingPlayer),
      false,
      'Outer box brush must NOT be inside tight melee hit range'
    );

    const res = updateEnemyMeleeContact(enemy, 0.016, brushingPlayer);
    assert.equal(res.didStrike, false);
    assert.equal(res.isWindingUp, false);

    // Very close core overlap (dx = 5px <= radiusX)
    const veryClosePlayer = { x: 105, y: 376, width: 14, height: 24 };
    assert.equal(
      isWithinEnemyMeleeRange(enemy, veryClosePlayer),
      true,
      'Very close overlap must enter tight melee hit range'
    );
  });

  it('adds a short windup delay before landing hit instead of instant contact damage', () => {
    const enemy = createEnemy('mana_husk', 100, 380);
    const closePlayer = { x: 104, y: 376, width: 14, height: 24 };

    // Frame 1: enters range -> starts windup, does NOT hit immediately
    const first = updateEnemyMeleeContact(enemy, 0.016, closePlayer);
    assert.equal(first.didStrike, false, 'Must NOT deal instant damage on first close frame');
    assert.equal(first.isWindingUp, true, 'Must enter melee windup delay');

    // Halfway through windup: still no hit
    const mid = updateEnemyMeleeContact(enemy, 0.14, closePlayer);
    assert.equal(mid.didStrike, false, 'Must still be winding up before delay finishes');
    assert.equal(mid.isWindingUp, true);

    // Finish windup while player stays very close -> lands strike!
    const finish = updateEnemyMeleeContact(enemy, 0.22, closePlayer);
    assert.equal(finish.didStrike, true, 'Should land melee strike after delay if player stays close');
    assert.equal(finish.isWindingUp, false);

    // Immediately after strike -> on cooldown, cannot spam damage
    const after = updateEnemyMeleeContact(enemy, 0.05, closePlayer);
    assert.equal(after.didStrike, false);
    assert.equal(after.isWindingUp, false);
  });

  it('misses cleanly when the player backs away or jumps out during the windup delay', () => {
    const enemy = createEnemy('corrupted_sentinel', 100, 378);
    const closePlayer = { x: 104, y: 376, width: 14, height: 24 };

    const start = updateEnemyMeleeContact(enemy, 0.016, closePlayer);
    assert.equal(start.isWindingUp, true);

    // Player dashes/steps away before windup completes
    const dodgedPlayer = { x: 124, y: 376, width: 14, height: 24 };
    const finish = updateEnemyMeleeContact(enemy, 0.4, dodgedPlayer);
    assert.equal(finish.didStrike, false, 'Dodging out during windup must avoid melee damage');
  });

  it('cancels active melee windup if the player staggers/hits the enemy', () => {
    const enemy = createEnemy('mana_husk', 100, 380);
    const closePlayer = { x: 104, y: 376, width: 14, height: 24 };

    updateEnemyMeleeContact(enemy, 0.016, closePlayer);
    assert.ok(enemy.meleeWindupTimer > 0);

    // Player hits enemy -> applies stunTimer
    damageEnemy(enemy, 10, false, 'slash');
    const res = updateEnemyMeleeContact(enemy, 0.016, closePlayer);
    assert.equal(res.didStrike, false);
    assert.equal(res.isWindingUp, false);
    assert.equal(enemy.meleeWindupTimer, 0, 'Stun must cancel enemy melee windup');
  });
});
