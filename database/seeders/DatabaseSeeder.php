<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['OPERATOR', 'ADMIN'] as $authority) {
            Role::query()->firstOrCreate(['authority' => $authority]);
        }

        $this->call(ProductSeeder::class);

        $adminEmail = env('SEED_ADMIN_EMAIL');
        $adminPassword = env('SEED_ADMIN_PASSWORD');

        if (empty($adminEmail) || empty($adminPassword)) {
            $this->command?->info('SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD nao configurados. Pulando ADMIN inicial.');
            return;
        }

        $adminRoleId = Role::query()
            ->where('authority', 'ADMIN')
            ->value('id');

        $admin = User::query()->updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Admin',
                'password' => Hash::make($adminPassword),
            ],
        );

        if ($adminRoleId) {
            $admin->roles()->sync([$adminRoleId]);
        }
    }
}

