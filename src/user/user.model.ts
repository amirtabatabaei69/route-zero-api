import mongoose, {Schema, Document} from 'mongoose';


export enum UserRole {
    OWNER = 'OWNER',
    ADMIN = 'ADMIN',
    MEMBER = 'MEMBER',
    VIEWER = 'VIEWER',
}


export enum Permission {

    USERS_VIEW = 'users:view',
    USERS_CREATE = 'users:create',
    USERS_UPDATE = 'users:update',
    USERS_DELETE = 'users:delete',
    USERS_INVITE = 'users:invite',


    PROJECTS_VIEW = 'projects:view',
    PROJECTS_CREATE = 'projects:create',
    PROJECTS_UPDATE = 'projects:update',
    PROJECTS_DELETE = 'projects:delete',


    ANALYTICS_VIEW = 'analytics:view',
    ANALYTICS_EXPORT = 'analytics:export',


    ORG_SETTINGS_VIEW = 'org:settings:view',
    ORG_SETTINGS_UPDATE = 'org:settings:update',
    ORG_BILLING_VIEW = 'org:billing:view',
    ORG_BILLING_UPDATE = 'org:billing:update',


}

/**
 * Default permission sets for each role
 */
export const RolePermissions: Record<UserRole, Permission[]> = {
    [UserRole.OWNER]: [

        ...Object.values(Permission),
    ],

    [UserRole.ADMIN]: [

        Permission.USERS_VIEW,
        Permission.USERS_CREATE,
        Permission.USERS_UPDATE,
        Permission.USERS_DELETE,
        Permission.USERS_INVITE,
        Permission.PROJECTS_VIEW,
        Permission.PROJECTS_CREATE,
        Permission.PROJECTS_UPDATE,
        Permission.PROJECTS_DELETE,
        Permission.ANALYTICS_VIEW,
        Permission.ORG_SETTINGS_VIEW,
        Permission.ORG_SETTINGS_UPDATE,

    ],

    [UserRole.MEMBER]: [
        Permission.USERS_VIEW,
        Permission.PROJECTS_VIEW,
        Permission.PROJECTS_CREATE,
        Permission.PROJECTS_UPDATE,
        Permission.ANALYTICS_VIEW,
    ],

    [UserRole.VIEWER]: [
        Permission.USERS_VIEW,
        Permission.PROJECTS_VIEW,
        Permission.ANALYTICS_VIEW,
    ],
};


export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;


    cognitoId: string;

    email: string;
    name: string;
    avatar?: string;


    organizationId: mongoose.Types.ObjectId;
    role: UserRole;
    permissions: Permission[];

    isPlatformAdmin: boolean;


    status: 'active' | 'invited' | 'suspended';
    lastLoginAt?: Date;
    invitedBy?: mongoose.Types.ObjectId;
    invitedAt?: Date;


    createdAt: Date;
    updatedAt: Date;


    hasPermission(permission: Permission): boolean;

    hasAnyPermission(permissions: Permission[]): boolean;

    hasAllPermissions(permissions: Permission[]): boolean;
}


const userSchema = new Schema<IUser>({

    cognitoId: {
        type: String,
        unique: true,
        sparse: true,
        index: true,
    },


    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true,
        validate: {
            validator: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
            message: 'Invalid email format',
        },
    },

    name: {
        type: String,
        required: true,
        trim: true,
    },

    avatar: String,

    organizationId: {
        type: Schema.Types.ObjectId,
        ref: 'Organization',
        index: true,
    },

    role: {
        type: String,
        enum: Object.values(UserRole),
        default: UserRole.MEMBER,
        required: true,
    },


    permissions: [{
        type: String,
        enum: Object.values(Permission),
    }],

    status: {
        type: String,
        enum: ['active', 'invited', 'suspended'],
        default: 'active',
        required: true,
    },

    lastLoginAt: Date,

    invitedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
    },
    invitedAt: Date,

    isPlatformAdmin: {
        type: Boolean,
        default: false,
        index: true,
    },


}, {
    timestamps: true,
    toJSON: {virtuals: true, versionKey: false},
    toObject: {virtuals: true},
});


userSchema.index({organizationId: 1, email: 1});
userSchema.index({organizationId: 1, role: 1});
userSchema.index({organizationId: 1, status: 1});


userSchema.virtual('id').get(function (this: IUser) {
    return this._id.toString();
});


userSchema.methods.hasPermission = function (permission: Permission): boolean {
    return this.permissions.includes(permission);
};


userSchema.methods.hasAnyPermission = function (permissions: Permission[]): boolean {
    return permissions.some(p => this.permissions.includes(p));
};


userSchema.methods.hasAllPermissions = function (permissions: Permission[]): boolean {
    return permissions.every(p => this.permissions.includes(p));
};


userSchema.pre('save', function () {
    if (!this.permissions || this.permissions.length === 0) {
        this.permissions = RolePermissions[this.role];
    }

    if (this.isModified('role')) {
        this.permissions = RolePermissions[this.role];
    }
});


export const User = mongoose.model<IUser>('User', userSchema);