#!/bin/bash
red=\033[0;31m
green=$'e[32m
nc=$e[0m'
greet(){

entr=('h' 'e' 'l' 'l' 'o')

while true ;do
  
 for  i in ${entr[@]}; do
  printf '%s\r' $i
  sleep .2
 done
done
}
main(){
  greet&
echo "${red} tired of this boot splash, here are some  splash options to check out:\n${nc}"0.02

ls -a /usr/share/plymouth/themes
echo " choose a splash by entering  a desired theme from options above, some may not work though:"

 read -r  file 
 

  sudo plymouth-set-default-theme $file 
  sudo plymouthd
  sudo plymouth --show-splash
 # wait to see it (you can open a terminal to see it for a few seconds)

  sleep 10
  sudo plymouth --quit
  sudo pkill plymouthd
 
if [ $?  -eq 0 ];then
  echo "success"
fi
}
main 
