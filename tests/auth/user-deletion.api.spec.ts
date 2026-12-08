import { test, expect } from '@fixtures/dataFixtures';
import { randomUUID } from 'node:crypto';

test.describe('User account deletion API', () => {
  test('AT-31.1: Administrator deletes a student account', async ({
    authenticatedApiStudent,
    adminUserController,
  }) => {
    await test.step('Delete student account', async () => {
      const response = await adminUserController.deleteUser(
        authenticatedApiStudent.id,
      );

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
    });

    await test.step('Verify deleted account no longer exists', async () => {
      const response = await adminUserController.deleteUser(
        authenticatedApiStudent.id,
      );

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({
        error: 'Користувача не знайдено',
      });
    });
  });

  test('AT-31.2: Deleted user session becomes invalid', async ({
    authenticatedApiStudent,
    adminUserController,
    studentUserController,
  }) => {
    await test.step('Verify student session is valid before deletion', async () => {
      const response = await studentUserController.deleteUser(
        authenticatedApiStudent.id,
      );

      expect(response.status()).toBe(403);
    });

    await test.step('Delete student account as administrator', async () => {
      const response = await adminUserController.deleteUser(
        authenticatedApiStudent.id,
      );

      expect(response.status()).toBe(200);
    });

    await test.step('Verify deleted user session is invalid', async () => {
      const response = await studentUserController.deleteUser(
        authenticatedApiStudent.id,
      );

      expect(response.status()).toBe(401);
      expect(await response.json()).toEqual({
        error: 'Увійдіть до облікового запису',
      });
    });
  });

  test('AT-31.3: Administrator cannot delete a nonexistent user', async ({
    adminUserController,
  }) => {
    const userId = randomUUID();

    await test.step('Attempt to delete a nonexistent user', async () => {
      const response = await adminUserController.deleteUser(userId);

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({
        error: 'Користувача не знайдено',
      });
    });
  });

  test('AT-31.4: Administrator cannot delete own account', async ({
    authenticatedApiAdmin,
    adminUserController,
  }) => {
    await test.step('Attempt to delete own administrator account', async () => {
      const response = await adminUserController.deleteUser(
        authenticatedApiAdmin.id,
      );

      expect(response.status()).toBe(409);
      expect(await response.json()).toEqual({
        error: 'Ви не можете видалити власний обліковий запис',
      });
    });
  });

  test('AT-31.5: Student cannot delete own account', async ({
    authenticatedApiStudent,
    studentUserController,
  }) => {
    await test.step('Attempt to delete own account as student', async () => {
      const response = await studentUserController.deleteUser(
        authenticatedApiStudent.id,
      );

      expect(response.status()).toBe(403);
      expect(await response.json()).toEqual({
        error: 'Потрібні права адміністратора',
      });
    });
  });

  test('AT-31.6: Guest cannot delete a user', async ({
    authenticatedApiStudent,
    guestUserController,
  }) => {
    await test.step('Attempt to delete a user without authentication', async () => {
      const response = await guestUserController.deleteUser(
        authenticatedApiStudent.id,
      );

      expect(response.status()).toBe(401);
      expect(await response.json()).toEqual({
        error: 'Увійдіть до облікового запису',
      });
    });
  });
});
