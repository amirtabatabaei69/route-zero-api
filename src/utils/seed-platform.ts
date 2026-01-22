import mongoose from 'mongoose';
import { Organization } from '../organization/organization.model';
import { User } from '../user/user.model';

export async function ensurePlatformOrg(): Promise<void> {
  try {
    // Check if platform org exists
    let platformOrg = await Organization.findOne({ isPlatformOrg: true });

    if (!platformOrg) {
      // Find or create a platform admin user first
      let platformAdmin = await User.findOne({ isPlatformAdmin: true });

      if (!platformAdmin) {
        console.log('No platform admin found. Platform org will be created when first admin is registered.');
        return;
      }

      // Create platform organization
      platformOrg = await Organization.create({
        name: 'Platform',
        slug: 'platform',
        status: 'active',
        ownerId: platformAdmin._id,
        isPlatformOrg: true,
        maxUsers: 1000,
      });

      console.log('Platform organization created:', platformOrg.id);

      // Update platform admin to belong to platform org
      await User.updateMany(
        { isPlatformAdmin: true, organizationId: { $exists: false } },
        { $set: { organizationId: platformOrg._id } }
      );

      console.log('Platform admins assigned to platform organization');
    }

    // Ensure all platform admins belong to platform org
    await User.updateMany(
      { isPlatformAdmin: true, organizationId: { $ne: platformOrg._id } },
      { $set: { organizationId: platformOrg._id } }
    );
  } catch (error) {
    console.error('Error ensuring platform org:', error);
  }
}