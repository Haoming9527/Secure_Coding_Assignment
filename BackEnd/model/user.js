const db = require("./databaseConfig");
var config = require('../config.js');
const validator = require('validator');
const winston =require('winston');
var jwt = require('jsonwebtoken');
require('dotenv').config();
const jwtSecret = process.env.JWT_SECRET_KEY;


const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports:[
    new winston.transports.File({ filename: 'user-activity.log'})
  ]
})

const userDB = {

  //Add new user to database
  addNewUser: (username, email, contact, password, type, profile_pic_url, callback) => {
    if (!username || !validator.isEmail(email) || !validator.isMobilePhone(contact + '') || !validator.isStrongPassword(password) ||
     (profile_pic_url && !validator.isURL(profile_pic_url))
    ) {
      logger.warn('Invalid user registration data', { username, email, contact });
      return callback(new Error("Invalid input data"), null);
    }

    //Connects
    var dbConn = db.getConnection();
    dbConn.connect(async function (err) {

      //Return error
      if (err) {
        logger.error('Database connection failed', { error:err });
        return callback(err, null)
      } 
      
      try {
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        //Sql query
        dbConn.query(`
      insert into user 
      (username, email, contact, password, type, profile_pic_url) values
      (?, ?, ?, ?, ?, ?);`, [username, email, contact, hashedPassword, type, profile_pic_url], function (err, results) {

          //End connection
          dbConn.end();

          if (err){
            logger.error('Error inserting user into database', { error: err });
          } else {
            logger.info('New user registered', { username, email});
          }
          return callback(err, results)
        });

      } catch (hashErr) {
        dbConn.end();
        logger.error('Error hashing password', { error: hashErr });
        return callback(hashErr, null);
      }

    });

  },

  //Get all user
  getAllUser: callback => {

    //Connects
    var dbConn = db.getConnection();
    dbConn.connect(function (err) {

      //Return error
      if (err) {

        return callback(err, null)

      } else {

        //Sql query
        dbConn.query(`
            SELECT 
            u.userid, 
            u.username, 
            u.email, 
            u.contact, 
            u.type, 
            u.profile_pic_url, 
            u.created_at 
            FROM user u;`, [], function (err, results) {

          //End connection
          dbConn.end();

          if (err)
            console.log(err)

          return callback(err, results)
        });

      }

    });

  },

  //Get user by userid
  getUser: (userid, callback) => {

    //Connects
    var dbConn = db.getConnection();
    dbConn.connect(function (err) {

      //Return error
      if (err) {

        return callback(err, null)

      } else {

        //Sql query
        dbConn.query(`
        SELECT 
        u.userid, 
        u.username, 
        u.email, 
        u.contact, 
        u.type, 
        u.profile_pic_url, 
        u.created_at 
        FROM user u 
        WHERE u.userid = ?;`, [userid], function (err, results) {

          //End connection
          dbConn.end();

          if (err)
            console.log(err)

          return callback(err, results)
        });

      }

    });

  },

  //Update user 
  updateUser: (username, email, contact, password, type, profile_pic_url, userid, oldPassword, callback) => {

    //Connects
    var dbConn = db.getConnection();
    dbConn.connect(function (err) {

      //Return error
      if (err) {
        return callback(err, null)
      } else {

        //Sql query
        dbConn.query(`
        Update user set 
        username=?, 
        email=?, 
        contact=?, 
        password=?, 
        type=?, 
        profile_pic_url=?
        where userid=? and password=?;`, [username, email, contact, password, type, profile_pic_url, userid, oldPassword], function (err, results) {

          //End connection
          dbConn.end();

          if (err)
            console.log(err)

          return callback(err, results)
        });

      }

    });

  },

  loginUser: function (username, password, callback) {
  var conn = db.getConnection();

  conn.connect(function (err) {
    if (err) {
      console.log(err);
      return callback(err, null);
    } else {
      let sql = 'SELECT * FROM user WHERE username = ?';

      conn.query(sql, [username], async function (err, result) {
        conn.end();

        if (err) {
          console.log("Err: " + err);
          return callback(err, null);
        } else {
          if (result.length === 1) {
            const user = result[0];

            try {
              const passwordMatches = await bcrypt.compare(password, user.password);
              if (passwordMatches) {
                const token = jwt.sign({
                  userid: user.userid,
                  type: user.type,
                }, jwtSecret, {
                  expiresIn: 86400 // 24 hours
                });

                return callback(null, user, token);
              } else {
                const err2 = new Error("Username or password does not match.");
                err2.statusCode = 401;  // Unauthorized
                return callback(err2, null, null);
              }
            } catch (compareErr) {
              console.log('Error comparing passwords', compareErr);
              return callback(compareErr, null, null);
            }

          } else {
            const err2 = new Error("Username or password does not match.");
            err2.statusCode = 401;
            return callback(err2, null, null);
          }
        }
      });
    }
  });
},

};

module.exports = userDB;