const { Sequelize, DataTypes } = require('sequelize');
const dotenv = require('dotenv');
dotenv.config();

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
    host: process.env.DB_HOST || '127.0.0.1',
    dialect: 'mysql',
    logging: false,
});

const User = require('./user')(sequelize, DataTypes);
const Assignment = require('./assignment')(sequelize, DataTypes);
const Group = require('./group')(sequelize, DataTypes);
const GroupMember = require('./groupMember')(sequelize, DataTypes);
const SubmissionConfirmation = require('./submissionConfirmation')(sequelize, DataTypes);

// Associations
User.hasMany(Group, { as: 'ownedGroups', foreignKey: 'ownerId' });
Group.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });

Group.belongsToMany(User, { through: GroupMember, as: 'members', foreignKey: 'groupId' });
User.belongsToMany(Group, { through: GroupMember, as: 'groups', foreignKey: 'userId' });

// Add explicit associations for GroupMember
GroupMember.belongsTo(Group, {
    foreignKey: {
        name: 'groupId',
        allowNull: false
    }
});
Group.hasMany(GroupMember, {
    foreignKey: {
        name: 'groupId',
        allowNull: false
    }
});

GroupMember.belongsTo(User, {
    foreignKey: {
        name: 'userId',
        allowNull: false
    }
});
User.hasMany(GroupMember, {
    foreignKey: {
        name: 'userId',
        allowNull: false
    }
});

Assignment.hasMany(SubmissionConfirmation, { as: 'confirmations', foreignKey: 'assignmentId' });
SubmissionConfirmation.belongsTo(Assignment, { foreignKey: 'assignmentId' });

Group.hasMany(SubmissionConfirmation, { as: 'confirmations', foreignKey: 'groupId' });
SubmissionConfirmation.belongsTo(Group, { foreignKey: 'groupId' });

module.exports = { sequelize, User, Assignment, Group, GroupMember, SubmissionConfirmation };
